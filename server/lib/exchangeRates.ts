/**
 * 汇率拉取与 KV 存取
 *
 * 作用：每周定时从公开汇率接口拉最新「1 本地币 = 多少人民币」，写入 Cloudflare KV；
 *       API 读请求优先用 KV，失败或本地开发时回退到 countryConfig 里的硬编码汇率。
 *
 * 参数 / 返回：见各函数注释。
 * 使用方法：Worker scheduled 调 refreshAndStoreFxRates；API 调 loadFxOverlay。
 */

import { COUNTRIES } from "./countryConfig";

/** KV 里存的快照结构 */
export type FxSnapshot = {
  /** ISO 时间，例如 2026-11-29T00:02:31.000Z */
  updatedAt: string;
  /** 数据来源说明 */
  source: string;
  /** 国家码 → 1 单位本地币兑换人民币 */
  rates: Record<string, number>;
};

/** Cloudflare KV 最小接口（避免强依赖 @cloudflare/workers-types） */
export type FxKv = {
  get(key: string, type?: "text"): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
};

const KV_KEY = "fx:snapshot";

/** 国家码 → ISO 货币码（和 countryConfig 一一对应） */
const COUNTRY_CURRENCY: Record<string, string> = {
  TH: "THB",
  VN: "VND",
  PH: "PHP",
  MY: "MYR",
  SG: "SGD",
  ID: "IDR",
};

/**
 * 各币种保留小数位（和页面展示习惯一致）
 * 为什么单独定：VND/IDR 很小，要用更多位；THB/MYR 等用 4 位就够。
 */
const RATE_DECIMALS: Record<string, number> = {
  TH: 4,
  VN: 6,
  PH: 4,
  MY: 4,
  SG: 4,
  ID: 6,
};

/** 单次更新相对硬编码兜底汇率的最大偏离比例；超过就丢弃，防脏数据 */
const MAX_DRIFT = 0.5;

/**
 * 把数字按指定小数位四舍五入
 * @param value 原始汇率，例如 0.19643779
 * @param decimals 保留位数，例如 4
 * @returns 例如 0.1964
 */
function roundRate(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * 校验新汇率是否合理
 * @param countryCode 国家码，例如 "TH"
 * @param next 新汇率
 * @returns true = 可用；false = 偏离过大或非法，应回退硬编码
 */
function isSaneRate(countryCode: string, next: number): boolean {
  if (!(next > 0) || !Number.isFinite(next)) return false;
  const fallback = COUNTRIES[countryCode]?.exchangeRateToCNY;
  if (!(fallback > 0)) return false;
  const drift = Math.abs(next - fallback) / fallback;
  return drift <= MAX_DRIFT;
}

/**
 * 从 open.er-api.com 拉最新汇率，转成「1 本地币 = CNY」
 *
 * @returns FxSnapshot；接口失败或字段不全时抛错
 * @example
 *   const snap = await fetchLatestFxSnapshot();
 *   // snap.rates.TH ≈ 0.1964
 */
export async function fetchLatestFxSnapshot(): Promise<FxSnapshot> {
  const res = await fetch("https://open.er-api.com/v6/latest/CNY", {
    headers: { accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`FX API HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    result?: string;
    time_last_update_utc?: string;
    rates?: Record<string, number>;
  };

  if (data.result !== "success" || !data.rates) {
    throw new Error("FX API returned unsuccessful payload");
  }

  const rates: Record<string, number> = {};
  for (const [code, currency] of Object.entries(COUNTRY_CURRENCY)) {
    const cnyPerUnitInverse = data.rates[currency]; // 1 CNY = N 本地币
    if (!(cnyPerUnitInverse > 0)) {
      throw new Error(`FX API missing rate for ${currency}`);
    }
    // 转成计算器约定：1 本地币 = X 人民币
    const raw = 1 / cnyPerUnitInverse;
    const rounded = roundRate(raw, RATE_DECIMALS[code] ?? 6);
    if (!isSaneRate(code, rounded)) {
      // 单币种异常：跳过，保留硬编码；其它币种照常更新
      console.warn(
        JSON.stringify({
          event: "fx_rate_rejected",
          countryCode: code,
          currency,
          rounded,
          fallback: COUNTRIES[code]?.exchangeRateToCNY,
        })
      );
      continue;
    }
    rates[code] = rounded;
  }

  if (Object.keys(rates).length === 0) {
    throw new Error("FX API produced no usable rates");
  }

  const updatedAt = data.time_last_update_utc
    ? new Date(data.time_last_update_utc).toISOString()
    : new Date().toISOString();

  return {
    updatedAt,
    source: "open.er-api.com",
    rates,
  };
}

/**
 * 从 KV 读快照；没有或坏数据时返回 null
 * @param kv Cloudflare KV 绑定；本地没绑定时传 undefined
 */
export async function readFxSnapshot(kv: FxKv | undefined): Promise<FxSnapshot | null> {
  if (!kv) return null;
  try {
    const raw = await kv.get(KV_KEY, "text");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FxSnapshot;
    if (!parsed || typeof parsed !== "object" || !parsed.rates) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * 把快照写入 KV
 * @param kv Cloudflare KV 绑定
 * @param snapshot 刚拉到的汇率
 */
export async function writeFxSnapshot(kv: FxKv, snapshot: FxSnapshot): Promise<void> {
  await kv.put(KV_KEY, JSON.stringify(snapshot));
}

/**
 * 定时任务入口：拉汇率 → 写入 KV
 * @param kv FX_RATES 绑定
 * @returns 写入成功的快照；失败抛错（由 scheduled 打日志）
 */
export async function refreshAndStoreFxRates(kv: FxKv): Promise<FxSnapshot> {
  const snapshot = await fetchLatestFxSnapshot();
  await writeFxSnapshot(kv, snapshot);
  console.log(
    JSON.stringify({
      event: "fx_rates_refreshed",
      updatedAt: snapshot.updatedAt,
      source: snapshot.source,
      countries: Object.keys(snapshot.rates),
    })
  );
  return snapshot;
}

/**
 * API 用的汇率覆盖表
 * @param kv 可选 KV；本地 Express 不传则返回 null（走硬编码）
 * @returns { rates, updatedAt } 或 null
 */
export async function loadFxOverlay(
  kv: FxKv | undefined
): Promise<{ rates: Record<string, number>; updatedAt: string } | null> {
  const snap = await readFxSnapshot(kv);
  if (!snap) return null;
  const rates: Record<string, number> = {};
  for (const [code, rate] of Object.entries(snap.rates)) {
    if (isSaneRate(code, rate)) rates[code] = rate;
  }
  if (Object.keys(rates).length === 0) return null;
  return { rates, updatedAt: snap.updatedAt };
}

/**
 * 把 KV 汇率叠到硬编码配置上（不改原对象）
 * @param countryCode 国家码
 * @param fallback 硬编码汇率
 * @param overlay loadFxOverlay 的结果
 */
export function resolveExchangeRate(
  countryCode: string,
  fallback: number,
  overlay: { rates: Record<string, number> } | null | undefined
): number {
  const live = overlay?.rates[countryCode];
  if (live != null && live > 0) return live;
  return fallback;
}

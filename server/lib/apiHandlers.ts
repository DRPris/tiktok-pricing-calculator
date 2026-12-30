/**
 * 定价 API 业务处理（不绑 Express / Worker）
 *
 * 作用：校验入参、换算人民币→本地币、调用 pricing 核心，返回 JSON 友好结果。
 * 前端只传成本和开关；完整费率表与算法留在服务端。
 */

import {
  COUNTRIES,
  COUNTRY_LIST,
  DATA_VERSION_LABEL,
  getDefaultCommissionRate,
  getDefaultDutyRate,
  hasFixedFeeWaiver,
  type Category,
} from "./countryConfig";
import { resolveExchangeRate } from "./exchangeRates";
import {
  analyzeRoi,
  calculatePricing,
  evaluatePricing,
  type PricingInput,
  type PricingResult,
  type TaxMode,
} from "./pricing";

/** KV 汇率覆盖：国家码 → 1 本地币兑人民币；没有则走硬编码 */
export type FxOverlay = { rates: Record<string, number>; updatedAt?: string } | null;

export type PublicMarket = {
  code: string;
  name: string;
  nameCN: string;
  currency: string;
  currencySymbol: string;
  exchangeRateToCNY: number;
  hasBXP: boolean;
  hasFixedFeeWaiver: boolean;
  dutyRateRange: [number, number];
  defaultDutyRate: number;
  vatName: string;
  commissionRangeNote: string;
  lastUpdated: string;
  notes?: string[];
  officialDocs?: { label: string; url: string }[];
  /** 仅豁免说明（不含固定费金额） */
  fixedFeeWaivers: { key: string; label: string; waiverNote: string }[];
  /** 按类目的默认佣金；有 BXP 时另给 bxp 字段 */
  defaultCommission: {
    electronics: number;
    other: number;
    bxpElectronics?: number;
    bxpOther?: number;
  };
};

export type CalculateBody = {
  countryCode: string;
  purchaseCostCNY: number;
  logisticsCostCNY: number;
  category: Category;
  /** 不传则用服务端默认佣金 */
  commissionRate?: number | null;
  dutyRate?: number;
  targetProfitRate?: number;
  platformSubsidy?: number;
  /** 买家支付的运费，本地货币 */
  buyerShipping?: number;
  sellerDiscount?: number;
  isBXP?: boolean;
  applyFixedFeeWaiver?: boolean;
  taxMode?: TaxMode;
  returnRate?: number;
  creatorCommissionRate?: number;
  adSpendRate?: number;
  retailPrice?: number;
};

export type BatchItem = CalculateBody & { id?: string | number };

export type ApiErrorBody = { error: string; message: string };

function isCategory(v: unknown): v is Category {
  return v === "electronics" || v === "other";
}

function isTaxMode(v: unknown): v is TaxMode {
  return v === "crossborder" || v === "local";
}

function asFiniteNumber(v: unknown, fallback: number): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function optionalFinite(v: unknown): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

/**
 * 把前端人民币口径转成 pricing 需要的本地币输入
 * @param fxOverlay 定时任务写入的 KV 汇率；本地开发可不传
 */
export function buildPricingInput(
  body: CalculateBody,
  fxOverlay?: FxOverlay
): PricingInput | { error: ApiErrorBody } {
  const countryCode = typeof body.countryCode === "string" ? body.countryCode.toUpperCase() : "";
  const config = COUNTRIES[countryCode];
  if (!config) {
    return { error: { error: "invalid_country", message: `Unknown country: ${body.countryCode}` } };
  }
  if (!isCategory(body.category)) {
    return { error: { error: "invalid_category", message: "category must be electronics | other" } };
  }

  const purchaseCostCNY = asFiniteNumber(body.purchaseCostCNY, NaN);
  const logisticsCostCNY = asFiniteNumber(body.logisticsCostCNY, NaN);
  if (!Number.isFinite(purchaseCostCNY) || purchaseCostCNY < 0) {
    return { error: { error: "invalid_purchase", message: "purchaseCostCNY must be a non-negative number" } };
  }
  if (!Number.isFinite(logisticsCostCNY) || logisticsCostCNY < 0) {
    return { error: { error: "invalid_logistics", message: "logisticsCostCNY must be a non-negative number" } };
  }

  const isBXP = Boolean(body.isBXP);
  const taxMode: TaxMode = isTaxMode(body.taxMode) ? body.taxMode : "crossborder";
  const dutyRate =
    optionalFinite(body.dutyRate) ?? getDefaultDutyRate(config);
  const commissionOverride = optionalFinite(body.commissionRate ?? undefined);
  const commissionRate =
    commissionOverride !== undefined
      ? commissionOverride
      : getDefaultCommissionRate(config, body.category, isBXP);

  // 优先用 KV 里的周更汇率，没有才用 countryConfig 硬编码
  const rate = resolveExchangeRate(countryCode, config.exchangeRateToCNY, fxOverlay);
  if (!(rate > 0)) {
    return { error: { error: "invalid_fx", message: "exchange rate missing" } };
  }

  return {
    countryCode,
    purchaseCost: purchaseCostCNY / rate,
    logisticsCost: logisticsCostCNY / rate,
    category: body.category,
    commissionRate: Math.max(commissionRate, 0),
    dutyRate: Math.max(dutyRate, 0),
    targetProfitRate: Math.max(asFiniteNumber(body.targetProfitRate, 0), 0),
    platformSubsidy: Math.max(asFiniteNumber(body.platformSubsidy, 0), 0),
    buyerShipping: Math.max(asFiniteNumber(body.buyerShipping, 0), 0),
    sellerDiscount: Math.max(asFiniteNumber(body.sellerDiscount, 0), 0),
    isBXP,
    applyFixedFeeWaiver: Boolean(body.applyFixedFeeWaiver),
    taxMode,
    returnRate: Math.min(Math.max(asFiniteNumber(body.returnRate, 0), 0), 1),
    creatorCommissionRate: Math.max(asFiniteNumber(body.creatorCommissionRate, 0), 0),
    adSpendRate: Math.max(asFiniteNumber(body.adSpendRate, 0), 0),
  };
}

/** 公开市场列表：只有表单展示需要的字段 */
export function getMarketsResponse(fxOverlay?: FxOverlay) {
  const markets: PublicMarket[] = COUNTRY_LIST.map((c) => {
    const pub: PublicMarket = {
      code: c.code,
      name: c.name,
      nameCN: c.nameCN,
      currency: c.currency,
      currencySymbol: c.currencySymbol,
      exchangeRateToCNY: resolveExchangeRate(c.code, c.exchangeRateToCNY, fxOverlay),
      hasBXP: c.hasBXP,
      hasFixedFeeWaiver: hasFixedFeeWaiver(c),
      dutyRateRange: c.dutyRateRange,
      defaultDutyRate: c.defaultDutyRate,
      vatName: c.vatName,
      commissionRangeNote: c.commission.rangeNote,
      lastUpdated: c.lastUpdated,
      notes: c.notes,
      officialDocs: c.officialDocs,
      fixedFeeWaivers: c.fixedFees
        .filter((fee) => Boolean(fee.waiverNote))
        .map((fee) => ({
          key: fee.key,
          label: fee.label,
          waiverNote: fee.waiverNote || "",
        })),
      defaultCommission: {
        electronics: c.commission.default.electronics,
        other: c.commission.default.other,
      },
    };
    if (c.hasBXP && c.commission.bxp) {
      pub.defaultCommission.bxpElectronics = c.commission.bxp.electronics;
      pub.defaultCommission.bxpOther = c.commission.bxp.other;
    }
    return pub;
  });

  return {
    dataVersion: DATA_VERSION_LABEL,
    markets,
    // 有周更快照时告诉前端汇率最近更新时间；没有则不返回该字段
    ...(fxOverlay?.updatedAt ? { fxUpdatedAt: fxOverlay.updatedAt } : {}),
  };
}

export function handleCalculate(
  body: CalculateBody,
  fxOverlay?: FxOverlay
): PricingResult | null | { error: ApiErrorBody } {
  const input = buildPricingInput(body, fxOverlay);
  if ("error" in input) return input;
  return calculatePricing(input);
}

export function handleEvaluate(
  body: CalculateBody,
  fxOverlay?: FxOverlay
): PricingResult | null | { error: ApiErrorBody } {
  const input = buildPricingInput(body, fxOverlay);
  if ("error" in input) return input;
  const retailPrice = optionalFinite(body.retailPrice);
  if (retailPrice === undefined || retailPrice <= 0) {
    return { error: { error: "invalid_retail", message: "retailPrice must be a positive number" } };
  }
  return evaluatePricing({ ...input, retailPrice });
}

export function handleRoi(body: CalculateBody, fxOverlay?: FxOverlay) {
  const input = buildPricingInput(body, fxOverlay);
  if ("error" in input) return input;
  const retailPrice = optionalFinite(body.retailPrice);
  if (retailPrice === undefined || retailPrice <= 0) {
    return { error: { error: "invalid_retail", message: "retailPrice must be a positive number" } };
  }
  return analyzeRoi({ ...input, retailPrice });
}

/**
 * 批量计算：每项可独立国家/参数
 * @returns { results: Array<{ id, ok, result?, error? }> }
 */
export function handleBatch(items: BatchItem[], fxOverlay?: FxOverlay) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: { error: "invalid_batch", message: "items must be a non-empty array" } as ApiErrorBody };
  }
  if (items.length > 200) {
    return { error: { error: "batch_too_large", message: "max 200 items per request" } as ApiErrorBody };
  }

  const results = items.map((item, index) => {
    const id = item.id ?? index;
    const mode = optionalFinite(item.retailPrice) !== undefined ? "evaluate" : "calculate";
    const out =
      mode === "evaluate" ? handleEvaluate(item, fxOverlay) : handleCalculate(item, fxOverlay);
    if (out && typeof out === "object" && "error" in out) {
      return { id, ok: false as const, error: out.error };
    }
    if (!out) {
      return {
        id,
        ok: false as const,
        error: { error: "unsolvable", message: "Could not solve pricing" } as ApiErrorBody,
      };
    }
    return { id, ok: true as const, result: out as PricingResult };
  });

  return { results };
}

/** 从 markets 公开数据取某国某类目默认佣金（前端表单用） */
export function resolvePublicDefaultCommission(
  market: PublicMarket,
  category: Category,
  isBXP: boolean
): number {
  if (market.hasBXP && isBXP) {
    if (category === "electronics" && market.defaultCommission.bxpElectronics != null) {
      return market.defaultCommission.bxpElectronics;
    }
    if (category === "other" && market.defaultCommission.bxpOther != null) {
      return market.defaultCommission.bxpOther;
    }
  }
  return market.defaultCommission[category];
}

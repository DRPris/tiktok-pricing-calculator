/**
 * 拉取并缓存公开市场配置
 *
 * 作用：导航、表单开关、汇率展示只依赖 /api/markets，不把完整费率表打进前端包。
 * 预渲染页会先塞一份 boot-markets；打开后还会再拉一次 API，这样周更汇率能马上反映到界面。
 */
import { readBootJson } from "@/lib/bootJson";
import { fetchMarkets } from "@/lib/pricingApi";
import type { MarketsResponse, PublicMarket } from "@/lib/pricingTypes";
import { useEffect, useState } from "react";

/**
 * 预渲染页面里如果已经带了市场列表，打开时直接用。
 * 这样第一次渲染就有国家数据，不会把整页换成「加载中」。
 */
const booted = readBootJson<MarketsResponse>("boot-markets");

let cachedMarkets: PublicMarket[] | null = booted?.markets?.length ? booted.markets : null;
let cachedVersion: string | null = booted?.dataVersion ?? null;
let cachedFxUpdatedAt: string | null = booted?.fxUpdatedAt ?? null;
/** 本次浏览会话是否已从 /api/markets 刷新过实时数据（避免每次切页重复发请求） */
let refreshedLive = false;
let inflight: Promise<void> | null = null;

/**
 * 向 /api/markets 要最新数据并写入模块缓存
 * @param force true = 即使已有 boot 缓存也再拉一次实时汇率（同会话只拉一次）
 */
async function loadMarketsOnce(force = false) {
  if (cachedMarkets && (!force || refreshedLive)) return;
  if (!inflight) {
    inflight = fetchMarkets()
      .then((data) => {
        cachedMarkets = data.markets;
        cachedVersion = data.dataVersion;
        cachedFxUpdatedAt = data.fxUpdatedAt ?? null;
        refreshedLive = true;
      })
      .finally(() => {
        inflight = null;
      });
  }
  await inflight;
}

// 模块一加载就去要市场数据：没有预渲染数据时必须拉；有的话也后台刷新一次拿到 KV 周更汇率。
if (typeof window !== "undefined") {
  void loadMarketsOnce(true).catch(() => {
    /* 首次失败由组件里展示错误；后台刷新失败就继续用 boot 数据 */
  });
}

export function useMarkets() {
  const [markets, setMarkets] = useState<PublicMarket[]>(cachedMarkets ?? []);
  const [dataVersion, setDataVersion] = useState<string | null>(cachedVersion);
  const [fxUpdatedAt, setFxUpdatedAt] = useState<string | null>(cachedFxUpdatedAt);
  const [loading, setLoading] = useState(!cachedMarkets);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(!cachedMarkets);

    // 若本会话尚未刷新过实时汇率，则拉一次；已刷新过会直接命中缓存，不会重复请求
    loadMarketsOnce(true)
      .then(() => {
        if (cancelled) return;
        setMarkets(cachedMarkets ?? []);
        setDataVersion(cachedVersion);
        setFxUpdatedAt(cachedFxUpdatedAt);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // 已有 boot / 旧缓存时刷新失败不算致命，继续展示旧数据
        if (!cachedMarkets) {
          setError(err instanceof Error ? err.message : "Failed to load markets");
        }
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const byCode = (code: string) => markets.find((m) => m.code === code);

  return { markets, dataVersion, fxUpdatedAt, loading, error, byCode };
}

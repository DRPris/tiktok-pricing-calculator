/**
 * 定价 API 客户端
 *
 * 作用：浏览器只通过 fetch 拿结果，不执行本地算法。
 * 失败时抛出 Error，调用方决定是否展示「无法计算」。
 */

import type {
  BatchResultItem,
  CalculateRequest,
  MarketsResponse,
  PricingResult,
  RoiResponse,
} from "./pricingTypes";

async function parseJson<T>(res: Response): Promise<T> {
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    const msg =
      data && typeof data === "object" && data !== null && "message" in data
        ? String((data as { message: unknown }).message)
        : `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

/** 公开市场列表（可缓存） */
export async function fetchMarkets(): Promise<MarketsResponse> {
  const res = await fetch("/api/markets");
  return parseJson<MarketsResponse>(res);
}

export async function apiCalculate(body: CalculateRequest): Promise<PricingResult> {
  const res = await fetch("/api/calculate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ result: PricingResult }>(res);
  return data.result;
}

export async function apiEvaluate(body: CalculateRequest): Promise<PricingResult> {
  const res = await fetch("/api/evaluate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ result: PricingResult }>(res);
  return data.result;
}

export async function apiRoi(body: CalculateRequest): Promise<RoiResponse> {
  const res = await fetch("/api/roi", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson<RoiResponse>(res);
}

export async function apiBatch(
  items: Array<CalculateRequest & { id?: string | number }>
): Promise<BatchResultItem[]> {
  const res = await fetch("/api/batch", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ items }),
  });
  const data = await parseJson<{ results: BatchResultItem[] }>(res);
  return data.results;
}

/**
 * Fetch API 风格的 /api 路由
 *
 * 作用：Express、Cloudflare Worker、预渲染临时服共用同一套入口。
 * 匹配成功返回 Response；非 /api 路径返回 null，交给静态资源处理。
 *
 * 生产环境可传入 FX_RATES（Cloudflare KV），让汇率优先读周更快照。
 */

import {
  getMarketsResponse,
  handleBatch,
  handleCalculate,
  handleEvaluate,
  handleRoi,
  type BatchItem,
  type CalculateBody,
  type FxOverlay,
} from "./apiHandlers";
import { loadFxOverlay, type FxKv } from "./exchangeRates";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export type ApiEnv = {
  FX_RATES?: FxKv;
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

async function readJsonBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/**
 * @param req 标准 Request（含 method / url / body）
 * @param env 可选；Worker 传入 { FX_RATES }，本地 Express 可不传
 * @returns API Response；不是 API 路由则 null
 */
export async function handleApiRequest(
  req: Request,
  env?: ApiEnv
): Promise<Response | null> {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (!path.startsWith("/api")) return null;

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET,POST,OPTIONS",
        "access-control-allow-headers": "content-type",
      },
    });
  }

  try {
    // 一次请求只读一次 KV，算价和市场列表共用同一份覆盖表
    const fxOverlay: FxOverlay = await loadFxOverlay(env?.FX_RATES);

    if (path === "/api/markets" && req.method === "GET") {
      return json(getMarketsResponse(fxOverlay));
    }

    if (path === "/api/calculate" && req.method === "POST") {
      const body = (await readJsonBody(req)) as CalculateBody | null;
      if (!body || typeof body !== "object") return json({ error: "invalid_body", message: "JSON body required" }, 400);
      const out = handleCalculate(body, fxOverlay);
      if (out && typeof out === "object" && "error" in out) return json(out.error, 400);
      if (!out) return json({ error: "unsolvable", message: "Could not solve pricing" }, 422);
      return json({ result: out });
    }

    if (path === "/api/evaluate" && req.method === "POST") {
      const body = (await readJsonBody(req)) as CalculateBody | null;
      if (!body || typeof body !== "object") return json({ error: "invalid_body", message: "JSON body required" }, 400);
      const out = handleEvaluate(body, fxOverlay);
      if (out && typeof out === "object" && "error" in out) return json(out.error, 400);
      if (!out) return json({ error: "unsolvable", message: "Could not evaluate pricing" }, 422);
      return json({ result: out });
    }

    if (path === "/api/roi" && req.method === "POST") {
      const body = (await readJsonBody(req)) as CalculateBody | null;
      if (!body || typeof body !== "object") return json({ error: "invalid_body", message: "JSON body required" }, 400);
      const out = handleRoi(body, fxOverlay);
      if (out && typeof out === "object" && "error" in out) return json(out.error, 400);
      if (!out) return json({ error: "unsolvable", message: "Could not analyze ROI" }, 422);
      return json(out);
    }

    if (path === "/api/batch" && req.method === "POST") {
      const body = (await readJsonBody(req)) as { items?: BatchItem[] } | BatchItem[] | null;
      const items = Array.isArray(body) ? body : body && typeof body === "object" ? body.items : null;
      if (!items) return json({ error: "invalid_body", message: "items array required" }, 400);
      const out = handleBatch(items, fxOverlay);
      if ("error" in out && out.error) return json(out.error, 400);
      return json(out);
    }

    return json({ error: "not_found", message: `No route ${req.method} ${path}` }, 404);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return json({ error: "internal", message }, 500);
  }
}

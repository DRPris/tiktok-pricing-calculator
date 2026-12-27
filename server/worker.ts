/**
 * Cloudflare Worker 入口
 *
 * 作用：
 * 1) 先处理该 301 的旧网址
 * 2) /api/* 走定价 handlers（汇率优先读 FX_RATES KV）
 * 3) 其余交给静态资源（预渲染 HTML + JS）
 * 4) 每周一 cron 拉最新汇率写入 KV，网站无需重新部署
 */
import { handleApiRequest } from "./lib/httpApi";
import { refreshAndStoreFxRates, type FxKv } from "./lib/exchangeRates";
import { seoRedirectTarget } from "./lib/seoRedirects";

export interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  FX_RATES: FxKv;
}

function redirect(location: string): Response {
  return new Response(null, {
    status: 301,
    headers: {
      Location: location,
      // 旧地址会长期有效，允许缓存一天，减少重复爬取
      "Cache-Control": "public, max-age=86400",
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "GET" || request.method === "HEAD") {
      const target = seoRedirectTarget(new URL(request.url));
      if (target) return redirect(target);
    }

    const api = await handleApiRequest(request, { FX_RATES: env.FX_RATES });
    if (api) return api;
    return env.ASSETS.fetch(request);
  },

  /**
   * Cron Triggers 入口（wrangler.jsonc → triggers.crons）
   * 失败会抛错，Cloudflare 会记为 failed scheduled event，方便在控制台排查。
   *
   * 这里不用 ScheduledController / ExecutionContext 类型名：
   * 项目没装 @cloudflare/workers-types，手写最小形状即可。
   */
  async scheduled(
    _controller: { cron: string; scheduledTime: number },
    env: Env,
    ctx: { waitUntil: (promise: Promise<unknown>) => void }
  ): Promise<void> {
    ctx.waitUntil(
      refreshAndStoreFxRates(env.FX_RATES).catch((err: unknown) => {
        console.error(
          JSON.stringify({
            event: "fx_rates_refresh_failed",
            message: err instanceof Error ? err.message : String(err),
          })
        );
        throw err;
      })
    );
  },
};

/**
 * GA4 事件封装
 *
 * 作用：统一走 gtag，避免各页面直接碰 window；没装统计脚本时静默跳过。
 * 事件名尽量沿用旧站（calculation_completed / switch_country 等），方便和历史 GA4 对比。
 *
 * 参数示例：
 * track("calculation_completed", { country: "MY", retail_price: 199 })
 *
 * 返回值：无
 *
 * 使用方法：
 * 用户真正操作后调用；页面自动算出来的第一次结果不要打，否则会刷爆。
 */

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
  }
}

export type AnalyticsParams = Record<string, string | number | boolean | undefined | null>;

/**
 * 发送自定义事件到 GA4。
 * @param name 事件名，例如 calculation_completed
 * @param params 附加维度；undefined/null 会被丢掉
 */
export function track(name: string, params?: AnalyticsParams) {
  if (typeof window === "undefined") return;
  const gtag = window.gtag;
  if (typeof gtag !== "function") return;

  const cleaned: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      cleaned[key] = value;
    }
  }

  try {
    gtag("event", name, cleaned);
  } catch {
    /* 统计失败不影响主流程 */
  }
}

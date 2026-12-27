/**
 * 把接口结果写进页面，下次打开时直接读出来
 *
 * 作用：预渲染时市场列表和默认报价已经算好了。
 * 如果打开页面还要再等一次接口，用户会先看到空白或红色报错。
 * 把结果放进一个 JSON 脚本，浏览器解析完 HTML 就能同步读到。
 *
 * 参数：
 * - id：页面上这个脚本的 id，例如 "boot-markets"
 * - value：要保存的数据；null 时不渲染
 *
 * 返回值：一个 type="application/json" 的 script，或 null
 *
 * 使用方法：
 * <BootJson id="boot-result" value={result} />
 * const saved = readBootJson<PricingResult>("boot-result");
 */
export function BootJson({ id, value }: { id: string; value: unknown }) {
  if (value == null) return null;
  // 小于号必须转义，否则 JSON 里的 "<" 会把 script 标签提前截断
  const json = JSON.stringify(value).replace(/</g, "\\u003c");
  return (
    <script id={id} type="application/json" dangerouslySetInnerHTML={{ __html: json }} />
  );
}

/**
 * 读取 BootJson 写进页面的数据
 *
 * 作用：在 React 第一次渲染之前拿到预渲染结果，避免界面先画错再改回来。
 * 参数：id，和 BootJson 的 id 相同
 * 返回值：解析后的数据；没有节点或 JSON 坏了就返回 null
 * 使用方法：const markets = readBootJson<MarketsResponse>("boot-markets");
 */
export function readBootJson<T>(id: string): T | null {
  if (typeof document === "undefined") return null;
  const el = document.getElementById(id);
  const raw = el?.textContent;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

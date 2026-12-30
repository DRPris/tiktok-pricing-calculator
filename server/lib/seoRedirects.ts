/**
 * 搜索引擎看到的旧网址 → 现在的正式网址
 *
 * 作用：Google Search Console 里大量「404」和「服务器错误」来自旧站。
 * 旧站下线时这些地址直接 404/500；新站又用首页 HTML 把找不到的地址回成 200，
 * Google 会当成重复页或软 404。这里在返回页面之前先做一次 301。
 *
 * 只处理三类有明确去处的地址：
 * 1. www / http → https://tiktokshopcalc.one
 * 2. 改过名的功能页、博客、西班牙语整站
 * 3. 已经下线的美/欧/日/英计算器 → 该语言的首页（总计算器）
 *
 * 没有对应页面的地址（扫描器路径、乱写的链接）不在这里处理，交给 404。
 *
 * @param url 浏览器或爬虫请求的完整地址
 * @returns 要跳去的绝对地址；不需要跳则返回 null
 *
 * 例：https://www.tiktokshopcalc.one/es/my-calculator/
 *  → https://tiktokshopcalc.one/en/my-calculator
 */

const APEX_HOST = "tiktokshopcalc.one";

/** 现在还在用的语言前缀。西班牙语 es 已下线，单独换成英文。 */
const LIVE_LANGS = ["zh", "en", "th", "vi", "fil", "ms", "id"] as const;

/**
 * 旧站有、现在没有的国家计算器。
 * es 在这里是「西班牙」，不是西班牙语前缀。
 */
const RETIRED_MARKETS = ["us", "uk", "it", "jp", "de", "es", "fr"] as const;

/** 与 client/src/lib/siteMap.ts 的 BLOG_SLUGS 保持一致 */
const BLOG_SLUGS = [
  "southeast-asia-tiktok-shop-fee-changes-december-2026",
  "thailand-fee-change-april-2026",
  "how-to-set-tiktok-shop-selling-price",
  "marketplace-vs-mall-philippines",
  "break-even-roas-for-beginner-sellers",
  "restricted-products-guide-2026",
  "crystal-silver-open-sale-2026",
  "global-market-fees-2026",
  "tiktok-shop-66-sale-guide",
];

/** 没有语言前缀的旧路径。GA4 里这些地址有真实访问。 */
const EXACT_REDIRECTS: Record<string, string> = {
  "/comparison": "/zh/multi-country",
  "/reverse": "/zh/profit-reverse",
  "/roi-analysis": "/zh/roi-analysis",
  "/batch": "/zh/batch-calculator",
  "/sea-calculator": "/zh",
  "/vn": "/zh/vn-calculator",
  "/my-calculator": "/zh/my-calculator",
  "/th/calculator": "/zh/th-calculator",
  "/blog": "/zh/blog",
  "/about-us": "/zh",
  "/terms-of-service": "/zh",
  "/privacy-policy": "/zh",
  "/faq": "/zh",
};

/**
 * 把路径收成现在的规范形式。
 * 尾斜杠、西班牙语、同内容的 sea-calculator、下线国家，都在这一步收掉。
 * @param pathname 以 / 开头的路径，不含域名和查询串
 * @returns 规范路径。本来就已经规范时，返回值与输入相同。
 */
export function canonicalPath(pathname: string): string {
  if (pathname.startsWith("/api")) return pathname;

  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    path = pathname;
  }
  // GA 里出现过 /en/my‑calculator，中间是不可见的连字符，不是普通减号
  path = path.replace(/\u2011/g, "-");
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);

  const exact = EXACT_REDIRECTS[path];
  if (exact) return exact;

  const blog = path.match(/^\/blog\/([^/]+)$/);
  if (blog) {
    const slug = blog[1];
    return BLOG_SLUGS.includes(slug) ? `/zh/blog/${slug}` : "/zh/blog";
  }

  // /es 和 /es/... 整段换成英文站的同一路径，后面再判断国家是否还在
  if (path === "/es") path = "/en";
  else if (path.startsWith("/es/")) path = `/en${path.slice(3)}`;

  const lang = LIVE_LANGS.join("|");
  const sea = path.match(new RegExp(`^/(${lang})/sea-calculator$`));
  if (sea) return `/${sea[1]}`;

  const retired = path.match(new RegExp(`^/(${lang})/(${RETIRED_MARKETS.join("|")})-calculator$`));
  if (retired) return `/${retired[1]}`;

  return path;
}

/**
 * @param url 当前请求的 URL 对象
 * @returns 301 的 Location。域名、协议、路径都没变时返回 null。
 */
export function seoRedirectTarget(url: URL): string | null {
  const next = new URL(url.href);
  const host = next.hostname.toLowerCase();
  const ours = host === APEX_HOST || host === `www.${APEX_HOST}`;

  // 只在正式域名上强制 https 和无 www。本地 localhost 不要被改掉。
  if (ours) {
    next.hostname = APEX_HOST;
    next.protocol = "https:";
  }

  next.pathname = canonicalPath(next.pathname);
  next.hash = "";

  const before = new URL(url.href);
  before.hash = "";
  if (next.hostname === before.hostname && next.protocol === before.protocol && next.pathname === before.pathname && next.search === before.search) {
    return null;
  }
  return next.href;
}

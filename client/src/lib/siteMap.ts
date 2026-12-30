/**
 * 全站路由表（单一来源）
 *
 * 作用：语言 × 功能页自动组合；以后加国家只改 MARKET_SLUGS / COUNTRIES，
 * 预渲染脚本和 sitemap 都会跟着变。
 *
 * 当前语言：zh / en / th / vi / fil / ms / id
 * 当前市场：TH VN PH MY SG ID（后续可继续加）
 */

export const LANGS = ["zh", "en", "th", "vi", "fil", "ms", "id"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_META: Record<
  Lang,
  { label: string; htmlLang: string; hreflang: string }
> = {
  zh: { label: "中文", htmlLang: "zh-CN", hreflang: "zh-CN" },
  en: { label: "English", htmlLang: "en", hreflang: "en" },
  th: { label: "ไทย", htmlLang: "th", hreflang: "th" },
  vi: { label: "Tiếng Việt", htmlLang: "vi", hreflang: "vi" },
  fil: { label: "Filipino", htmlLang: "fil", hreflang: "fil" },
  ms: { label: "Bahasa Melayu", htmlLang: "ms", hreflang: "ms" },
  id: { label: "Bahasa Indonesia", htmlLang: "id", hreflang: "id" },
};

/** 市场路径片段 → 国家代码。以后加美国等：在这里加一行即可 */
export const MARKET_SLUGS = ["th", "vn", "ph", "my", "sg", "id"] as const;
export type MarketSlug = (typeof MARKET_SLUGS)[number];

export const SLUG_TO_CODE: Record<MarketSlug, string> = {
  th: "TH",
  vn: "VN",
  ph: "PH",
  my: "MY",
  sg: "SG",
  id: "ID",
};

export const CODE_TO_SLUG: Record<string, MarketSlug> = {
  TH: "th",
  VN: "vn",
  PH: "ph",
  MY: "my",
  SG: "sg",
  ID: "id",
};

/**
 * 与语言无关的功能页后缀。
 * sea-calculator 和首页是同一页，由服务器 301，不再单独做页面、也不进 sitemap。
 */
export const FEATURE_SUFFIXES = [
  "multi-country",
  "profit-reverse",
  "roi-analysis",
  "batch-calculator",
] as const;

/**
 * 旧站博客 slug。顺序按 2026-06 至 2026-09 浏览量从高到低。
 * 原文丢失，正文在 blogPosts.ts，网址保持不变。
 */
export const BLOG_SLUGS = [
  "southeast-asia-tiktok-shop-fee-changes-december-2026",
  "thailand-fee-change-april-2026",
  "how-to-set-tiktok-shop-selling-price",
  "marketplace-vs-mall-philippines",
  "break-even-roas-for-beginner-sellers",
  "restricted-products-guide-2026",
  "crystal-silver-open-sale-2026",
  "global-market-fees-2026",
  "tiktok-shop-66-sale-guide",
] as const;

/**
 * 生成全部需要预渲染 / 收录的路径（不含尾斜杠）
 * @returns 例如 ["/zh", "/zh/th-calculator", "/en/multi-country", ...]
 */
export function getAllStaticPaths(): string[] {
  const paths: string[] = [];
  for (const lang of LANGS) {
    paths.push(`/${lang}`);
    for (const feature of FEATURE_SUFFIXES) {
      paths.push(`/${lang}/${feature}`);
    }
    for (const slug of MARKET_SLUGS) {
      paths.push(`/${lang}/${slug}-calculator`);
    }
    paths.push(blogIndexPath(lang));
    for (const slug of BLOG_SLUGS) {
      paths.push(blogPostPath(lang, slug));
    }
  }
  return paths;
}

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

export function seaPath(lang: Lang) {
  return `/${lang}`;
}

export function seaAliasPath(lang: Lang) {
  return `/${lang}/sea-calculator`;
}

export function marketPath(lang: Lang, code: string) {
  const slug = CODE_TO_SLUG[code] ?? "th";
  return `/${lang}/${slug}-calculator`;
}

export function multiPath(lang: Lang) {
  return `/${lang}/multi-country`;
}

export function reversePath(lang: Lang) {
  return `/${lang}/profit-reverse`;
}

export function roiPath(lang: Lang) {
  return `/${lang}/roi-analysis`;
}

export function batchPath(lang: Lang) {
  return `/${lang}/batch-calculator`;
}

export function blogIndexPath(lang: Lang) {
  return `/${lang}/blog`;
}

export function blogPostPath(lang: Lang, slug: string) {
  return `/${lang}/blog/${slug}`;
}

/** 切换语言时保留功能路径后缀 */
export function swapLang(pathname: string, next: Lang): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return `/${next}`;
  if (isLang(parts[0])) {
    parts[0] = next;
    return "/" + parts.join("/");
  }
  return `/${next}`;
}

export const SITE_ORIGIN = "https://tiktokshopcalc.one";

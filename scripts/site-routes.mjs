/**
 * 预渲染 / sitemap 用的路由列表（与 client/src/lib/siteMap.ts 保持同步）
 * 以后加国家：在 MARKET_SLUGS 加一项；加语言：在 LANGS 加一项。
 */

export const LANGS = ["zh", "en", "th", "vi", "fil", "ms", "id"];
export const MARKET_SLUGS = ["th", "vn", "ph", "my", "sg", "id"];
export const FEATURE_SUFFIXES = [
  "multi-country",
  "profit-reverse",
  "roi-analysis",
  "batch-calculator",
];

/** 与 client/src/lib/siteMap.ts 的 BLOG_SLUGS 保持一致 */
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
];
export const SITE_ORIGIN = "https://tiktokshopcalc.one";

export function getAllStaticPaths() {
  const paths = [];
  for (const lang of LANGS) {
    paths.push(`/${lang}`);
    for (const feature of FEATURE_SUFFIXES) {
      paths.push(`/${lang}/${feature}`);
    }
    for (const slug of MARKET_SLUGS) {
      paths.push(`/${lang}/${slug}-calculator`);
    }
    paths.push(`/${lang}/blog`);
    for (const slug of BLOG_SLUGS) {
      paths.push(`/${lang}/blog/${slug}`);
    }
  }
  return paths;
}

/**
 * 预渲染 / sitemap 用的路由列表（与 client/src/lib/siteMap.ts 保持同步）
 * 以后加国家：在 MARKET_SLUGS 加一项；加语言：在 LANGS 加一项。
 */

export const LANGS = ["zh", "en", "th", "vi", "fil", "ms", "id"];
export const MARKET_SLUGS = ["th", "vn", "ph", "my", "sg", "id"];
export const FEATURE_SUFFIXES = [
  "sea-calculator",
  "multi-country",
  "profit-reverse",
  "roi-analysis",
  "batch-calculator",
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
  }
  return paths;
}

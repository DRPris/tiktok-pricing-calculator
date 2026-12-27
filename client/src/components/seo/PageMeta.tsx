/**
 * 页面 SEO 元信息（预渲染后会写进静态 HTML）
 */
import { Helmet } from "react-helmet-async";
import { LANGS, LANG_META, SITE_ORIGIN, swapLang, type Lang } from "@/lib/siteMap";

export function PageMeta({
  title,
  description,
  path,
  lang,
  noindex,
}: {
  title: string;
  description: string;
  path: string;
  lang: Lang;
  /** 这篇没有对应正文时设为 true，避免被收成一篇空文章 */
  noindex?: boolean;
}) {
  const url = `${SITE_ORIGIN}${path}`;
  const fullTitle = `${title} | TikTok Shop Calc`;
  return (
    <Helmet>
      <html lang={LANG_META[lang].htmlLang} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex ? <meta name="robots" content="noindex" /> : null}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="TikTok Shop Calc" />
      <meta name="twitter:card" content="summary_large_image" />
      {LANGS.map((l) => (
        <link key={l} rel="alternate" hrefLang={LANG_META[l].hreflang} href={`${SITE_ORIGIN}${swapLang(path, l)}`} />
      ))}
      {/* x-default 必须是「这一页」的英文版，不能每页都指到英文首页 */}
      <link rel="alternate" hrefLang="x-default" href={`${SITE_ORIGIN}${swapLang(path, "en")}`} />
    </Helmet>
  );
}

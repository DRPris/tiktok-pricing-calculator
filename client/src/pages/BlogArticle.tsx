/**
 * 单篇博客
 *
 * 作用：恢复旧站 /blog/:slug。slug 不在 8 篇清单里时，留在站内并给回列表的入口。
 * 参数：无。slug 从网址读取，例如 /zh/blog/thailand-fee-change-april-2026。
 * 返回：文章页。
 */
import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { getBlogPost, listBlogPosts, pickLocalized, type BlogTool } from "@/lib/blogPosts";
import { useI18n } from "@/lib/i18n";
import { blogIndexPath, blogPostPath, marketPath, multiPath, reversePath, roiPath, seaPath } from "@/lib/routes";
import type { Lang } from "@/lib/siteMap";
import { Link, useParams } from "wouter";

function toolHref(lang: Lang, tool: BlogTool): string {
  if (tool === "roi") return roiPath(lang);
  if (tool === "reverse") return reversePath(lang);
  if (tool === "multi") return multiPath(lang);
  if (tool === "th") return marketPath(lang, "TH");
  if (tool === "ph") return marketPath(lang, "PH");
  return seaPath(lang);
}

export default function BlogArticle() {
  const { lang, t } = useI18n();
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";
  const post = getBlogPost(slug);

  if (!post) {
    return (
      <SiteShell>
        <PageMeta title={t("blog.missing")} description={t("blog.indexSub")} path={blogPostPath(lang, slug || "missing")} lang={lang} noindex />
        <div className="container mx-auto max-w-3xl px-4 py-16">
          <h1 className="font-display text-3xl font-semibold">{t("blog.missing")}</h1>
          <p className="text-muted-foreground mt-3">{t("blog.indexSub")}</p>
          <Button asChild className="mt-6">
            <Link href={blogIndexPath(lang)}>{t("blog.back")}</Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  const others = listBlogPosts().filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <SiteShell>
      <PageMeta
        title={pickLocalized(lang, post.title)}
        description={pickLocalized(lang, post.description)}
        path={blogPostPath(lang, post.slug)}
        lang={lang}
      />
      {/* 居中并保留左右间距，避免手机上的正文贴着屏幕边缘 */}
      <article className="container mx-auto max-w-3xl px-4 py-10">
        <Link href={blogIndexPath(lang)} className="text-sm text-primary hover:underline">
          {t("blog.back")}
        </Link>
        <h1 className="font-display text-3xl font-semibold mt-4 leading-tight">{pickLocalized(lang, post.title)}</h1>
        <p className="text-sm text-muted-foreground mt-3">
          {post.updatedAt
            ? `${pickLocalized(lang, { zh: "核对日期", en: "Checked on" })}: ${post.updatedAt}`
            : t("blog.rewritten")}
        </p>
        <div className="mt-8 space-y-4 text-[15px] leading-7">
          {post.blocks.map((block, index) => {
            if (block.type === "h2") {
              return (
                <h2 key={index} className="font-display text-xl font-semibold pt-4">
                  {pickLocalized(lang, block.text)}
                </h2>
              );
            }
            if (block.type === "ul") {
              return (
                <ul key={index} className="list-disc pl-5 space-y-2">
                  {block.items.map((item, itemIndex) => (
                    <li key={itemIndex}>{pickLocalized(lang, item)}</li>
                  ))}
                </ul>
              );
            }
            if (block.type === "links") {
              // 官方来源在新标签页打开，读者可以随时回到文章继续阅读。
              return (
                <ul key={index} className="rounded-md border border-border bg-card px-4 py-3 space-y-2 text-sm">
                  {block.items.map((item) => (
                    <li key={item.url}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={item.download ? "" : undefined}
                        className="text-primary underline underline-offset-2 hover:opacity-80 break-words"
                      >
                        {pickLocalized(lang, item.label)}
                      </a>
                    </li>
                  ))}
                </ul>
              );
            }
            if (block.type === "note") {
              return (
                <p key={index} className="rounded-md border border-border bg-secondary/60 px-4 py-3 text-sm">
                  {pickLocalized(lang, block.text)}
                </p>
              );
            }
            return <p key={index}>{pickLocalized(lang, block.text)}</p>;
          })}
        </div>
        <div className="mt-8">
          <Button asChild>
            <Link href={toolHref(lang, post.tool)}>{t("blog.openTool")}</Link>
          </Button>
        </div>
        <div className="mt-12 border-t border-border pt-6">
          <p className="text-sm text-muted-foreground mb-3">{t("blog.more")}</p>
          <ul className="space-y-2">
            {others.map((item) => (
              <li key={item.slug}>
                <Link href={blogPostPath(lang, item.slug)} className="text-sm hover:text-primary">
                  {pickLocalized(lang, item.title)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </SiteShell>
  );
}

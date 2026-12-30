/**
 * 博客列表
 *
 * 作用：恢复旧站 /blog。文章按历史浏览量排序。
 * 参数：无。语言来自页面外层的 I18nProvider。
 * 返回：列表页。
 */
import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { listBlogPosts, pickLocalized } from "@/lib/blogPosts";
import { useI18n } from "@/lib/i18n";
import { blogIndexPath, blogPostPath } from "@/lib/routes";
import { Link } from "wouter";

export default function BlogIndex() {
  const { lang, t } = useI18n();
  const posts = listBlogPosts();

  return (
    <SiteShell>
      <PageMeta title={t("blog.indexTitle")} description={t("blog.indexSub")} path={blogIndexPath(lang)} lang={lang} />
      <div className="container mx-auto max-w-3xl px-4 py-10">
        <p className="text-xs uppercase tracking-[0.16em] text-primary">{t("blog.kicker")}</p>
        <h1 className="font-display text-3xl font-semibold mt-2">{t("blog.indexTitle")}</h1>
        <p className="text-muted-foreground mt-3 leading-7">{t("blog.indexSub")}</p>
        <ul className="mt-8 space-y-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={blogPostPath(lang, post.slug)}
                className="block rounded-lg border border-border bg-card px-5 py-4 hover:border-primary/50"
              >
                <h2 className="font-display text-lg font-semibold">{pickLocalized(lang, post.title)}</h2>
                <p className="text-sm text-muted-foreground mt-1 leading-6">{pickLocalized(lang, post.description)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}

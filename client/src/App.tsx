import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { I18nProvider, detectLang, type Lang } from "@/lib/i18n";
import { LANGS, MARKET_SLUGS, SLUG_TO_CODE } from "@/lib/siteMap";
import NotFound from "@/pages/NotFound";
import { HelmetProvider } from "react-helmet-async";
import { lazy, Suspense, type ComponentType } from "react";
import { Redirect, Route, Switch } from "wouter";

/**
 * 每个页面单独打包。
 * 打开首页时不再下载博客、批量计算、ROI 的代码，首屏脚本会小一截。
 * 切到对应页面时，浏览器再去要那一块。
 */
const SeaCalculator = lazy(() => import("@/pages/SeaCalculator"));
const CountryCalculator = lazy(() => import("@/pages/CountryCalculator"));
const MultiCountry = lazy(() => import("@/pages/MultiCountry"));
const ProfitReverse = lazy(() => import("@/pages/ProfitReverse"));
const RoiAnalysis = lazy(() => import("@/pages/RoiAnalysis"));
const BatchCalculator = lazy(() => import("@/pages/BatchCalculator"));
const BlogIndex = lazy(() => import("@/pages/BlogIndex"));
const BlogArticle = lazy(() => import("@/pages/BlogArticle"));

/** 页面代码还在下载时先占住高度，避免布局跳一下。不写文案，因为这时语言包也可能还没到。 */
function PageFallback() {
  return <div className="min-h-screen" aria-busy="true" />;
}

function withLang(Page: ComponentType, lang: Lang) {
  return function Wrapped() {
    return (
      <I18nProvider lang={lang}>
        <Suspense fallback={<PageFallback />}>
          <Page />
        </Suspense>
      </I18nProvider>
    );
  };
}

function countryPage(lang: Lang, code: string) {
  return function Wrapped() {
    return (
      <I18nProvider lang={lang}>
        <Suspense fallback={<PageFallback />}>
          <CountryCalculator countryCode={code} />
        </Suspense>
      </I18nProvider>
    );
  };
}

function Router() {
  return (
    <Switch>
      {/* 根路径 → 按浏览器语言偏好进总计算器首页 */}
      <Route path="/">{() => <Redirect to={`/${detectLang("/")}`} />}</Route>

      {/* 无语言前缀的旧链接 */}
      <Route path="/sea-calculator">{() => <Redirect to="/zh" />}</Route>
      <Route path="/multi-country">{() => <Redirect to="/zh/multi-country" />}</Route>
      <Route path="/comparison">{() => <Redirect to="/zh/multi-country" />}</Route>
      <Route path="/comparison/">{() => <Redirect to="/zh/multi-country" />}</Route>
      <Route path="/profit-reverse">{() => <Redirect to="/zh/profit-reverse" />}</Route>
      <Route path="/reverse">{() => <Redirect to="/zh/profit-reverse" />}</Route>
      <Route path="/reverse/">{() => <Redirect to="/zh/profit-reverse" />}</Route>
      <Route path="/roi-analysis">{() => <Redirect to="/zh/roi-analysis" />}</Route>
      <Route path="/batch-calculator">{() => <Redirect to="/zh/batch-calculator" />}</Route>
      <Route path="/batch">{() => <Redirect to="/zh/batch-calculator" />}</Route>
      <Route path="/batch/">{() => <Redirect to="/zh/batch-calculator" />}</Route>
      {/* 旧站博客没有语言前缀，统一进中文版，网址后半段保持原 slug */}
      <Route path="/blog">{() => <Redirect to="/zh/blog" />}</Route>
      <Route path="/blog/">{() => <Redirect to="/zh/blog" />}</Route>
      <Route path="/blog/:slug">{(params) => <Redirect to={`/zh/blog/${params.slug}`} />}</Route>
      <Route path="/blog/:slug/">{(params) => <Redirect to={`/zh/blog/${params.slug}`} />}</Route>
      <Route path="/th/calculator">{() => <Redirect to="/zh/th-calculator" />}</Route>
      <Route path="/vn">{() => <Redirect to="/zh/vn-calculator" />}</Route>

      {LANGS.flatMap((lang) => [
        // 首页 = 东南亚总计算器
        <Route key={`${lang}-home`} path={`/${lang}`} component={withLang(SeaCalculator, lang)} />,
        <Route key={`${lang}-sea`} path={`/${lang}/sea-calculator`}>{() => <Redirect to={`/${lang}`} />}</Route>,
        <Route key={`${lang}-multi`} path={`/${lang}/multi-country`} component={withLang(MultiCountry, lang)} />,
        <Route key={`${lang}-reverse`} path={`/${lang}/profit-reverse`} component={withLang(ProfitReverse, lang)} />,
        <Route key={`${lang}-roi`} path={`/${lang}/roi-analysis`} component={withLang(RoiAnalysis, lang)} />,
        <Route key={`${lang}-batch`} path={`/${lang}/batch-calculator`} component={withLang(BatchCalculator, lang)} />,
        <Route key={`${lang}-blog`} path={`/${lang}/blog`} component={withLang(BlogIndex, lang)} />,
        <Route key={`${lang}-blog-post`} path={`/${lang}/blog/:slug`} component={withLang(BlogArticle, lang)} />,
        ...MARKET_SLUGS.map((slug) => (
          <Route
            key={`${lang}-${slug}`}
            path={`/${lang}/${slug}-calculator`}
            component={countryPage(lang, SLUG_TO_CODE[slug])}
          />
        )),
      ])}

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

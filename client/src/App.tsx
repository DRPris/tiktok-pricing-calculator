import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { I18nProvider, detectLang, type Lang } from "@/lib/i18n";
import { LANGS, MARKET_SLUGS, SLUG_TO_CODE } from "@/lib/siteMap";
import BatchCalculator from "@/pages/BatchCalculator";
import BlogArticle from "@/pages/BlogArticle";
import BlogIndex from "@/pages/BlogIndex";
import CountryCalculator from "@/pages/CountryCalculator";
import MultiCountry from "@/pages/MultiCountry";
import NotFound from "@/pages/NotFound";
import ProfitReverse from "@/pages/ProfitReverse";
import RoiAnalysis from "@/pages/RoiAnalysis";
import SeaCalculator from "@/pages/SeaCalculator";
import { HelmetProvider } from "react-helmet-async";
import { Redirect, Route, Switch } from "wouter";

function withLang(Page: React.ComponentType, lang: Lang) {
  return function Wrapped() {
    return (
      <I18nProvider lang={lang}>
        <Page />
      </I18nProvider>
    );
  };
}

function countryPage(lang: Lang, code: string) {
  return function Wrapped() {
    return (
      <I18nProvider lang={lang}>
        <CountryCalculator countryCode={code} />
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
        <Route key={`${lang}-sea`} path={`/${lang}/sea-calculator`} component={withLang(SeaCalculator, lang)} />,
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

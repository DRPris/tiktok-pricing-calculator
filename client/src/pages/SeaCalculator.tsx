/**
 * 东南亚总计算器（也是各语言的首页）
 *
 * 作用：挂上全站顶栏，并把计算状态交给工作台布局。
 * 参数：无。市场默认泰国，用户在页面上用芯片切换。
 * 返回值：整页。
 * 使用方法：路由 /zh（其他语言同理）指向本页。/zh/sea-calculator 会 301 到这里。
 */
import { SeaWorkbench } from "@/components/calculator/SeaWorkbench";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { useCalculatorState } from "@/hooks/useCalculatorState";
import { useI18n } from "@/lib/i18n";
import { seaPath } from "@/lib/routes";

export default function SeaCalculator() {
  const { lang, t } = useI18n();
  const state = useCalculatorState("TH");
  const path = seaPath(lang);

  return (
    <SiteShell showPrint>
      <PageMeta title={t("seo.homeTitle")} description={t("landing.sub")} path={path} lang={lang} />
      <SeaWorkbench state={state} />
    </SiteShell>
  );
}

/**
 * 计算结果反馈卡
 *
 * 作用：在报价数字下面，用一句人话说明这单赚不赚、钱被谁拿走了。
 * 参数：
 * - result：当前算出的定价结果
 * - targetProfitRate：目标成本利润率，例如 0.3。倒推页没有目标时传 0
 * 返回值：一块会随输入立刻更新的说明卡。算不出价格时不要渲染本组件。
 * 使用方法：放在总计算器瀑布下方、单国结果卡下方、倒推结果卡里面。
 */
import { buildResultReadout, fill } from "@/lib/resultFeedback";
import { useI18n } from "@/lib/i18n";
import type { PricingResult } from "@/lib/pricingTypes";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";

export function ResultFeedback({
  result,
  targetProfitRate,
}: {
  result: PricingResult;
  targetProfitRate: number;
}) {
  const { t } = useI18n();
  const readout = buildResultReadout(result, targetProfitRate);
  const Icon = readout.tone === "loss" ? AlertCircle : readout.tone === "thin" ? AlertTriangle : CheckCircle2;
  const toneClass =
    readout.tone === "loss"
      ? "border-destructive/30 bg-destructive/5 text-destructive"
      : readout.tone === "thin"
        ? "border-accent-foreground/15 bg-accent/40 text-accent-foreground"
        : "border-primary/25 bg-primary/5 text-primary";

  const lines = readout.noteKeys;

  return (
    <section className={`rounded-lg border p-4 ${toneClass}`} aria-live="polite">
      <p className="text-[11px] uppercase tracking-[0.14em] opacity-80">{t("feedback.kicker")}</p>
      <p className="mt-1 flex items-center gap-2 font-display text-lg font-semibold">
        <Icon className="h-5 w-5 shrink-0" />
        {t(readout.titleKey)}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-foreground">{fill(t(readout.bodyKey), readout.vars)}</p>
      <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-foreground/80">
        {lines.map((key) => (
          <li key={key}>• {fill(t(key), readout.vars)}</li>
        ))}
      </ul>
    </section>
  );
}

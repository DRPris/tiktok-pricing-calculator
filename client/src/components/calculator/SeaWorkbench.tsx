/**
 * 东南亚总计算器的工作台布局
 *
 * 作用：
 * 把「报价」钉在页面上方，国家用一排芯片切换，费用按扣减顺序铺开。
 * 这样改一个数字时，售价不会被长表单顶出屏幕，也不用在四个标签页之间来回点。
 *
 * 参数：
 * - state：useCalculatorState() 的返回值，例如采购 20、物流 5.5、目标利润 30%
 *
 * 返回值：
 * 一整页工作台（报价条 + 紧凑表单 + 费用瀑布）。不包含网站顶栏。
 *
 * 使用方法：
 * 只在 SeaCalculator 页面使用。单国页面仍用 CalculatorPanels 的左右卡片。
 */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { CalculatorState } from "@/hooks/useCalculatorState";
import { toSafeNumber } from "@/hooks/useCalculatorState";
import {
  commissionRangeNote,
  feeLabel,
  feeWaiver,
  marketName as localizedMarket,
  marketNotes,
  officialDocLabel,
} from "@/lib/countryCopy";
import { ResultFeedback } from "@/components/calculator/ResultFeedback";
import { ShareButton } from "@/components/calculator/ShareButton";
import { BootJson } from "@/lib/bootJson";
import { track } from "@/lib/analytics";
import { useI18n, type Lang, type MsgKey } from "@/lib/i18n";
import type { Category, PricingResult, PublicMarket, TaxMode } from "@/lib/pricingTypes";
import { fill } from "@/lib/resultFeedback";
import { deleteTemplate, listTemplates, saveTemplate } from "@/lib/templates";
import { AlertCircle, BookmarkPlus, ChevronDown, ChevronUp, FolderOpen, Sparkles } from "lucide-react";
import { useState } from "react";

/** 顶栏大约 61px（内边距 + 标志高度）。报价条贴在它下面，避免被挡住。 */
const STICKY_TOP = "top-[62px]";

export function SeaWorkbench({ state }: { state: CalculatorState }) {
  const { lang, t } = useI18n();
  const c = state.currentCountry;
  const result = state.result;
  if (!c) {
    return (
      <div className="container py-10 text-sm text-muted-foreground">{t("common.loading")}</div>
    );
  }
  const marketName = localizedMarket(c.code, lang, lang === "zh" ? c.nameCN : c.name);
  const shopLabel = state.taxMode === "local" ? t("form.local") : t("form.crossborder");

  return (
    <div className="pb-16" data-calc-root="">
      {/* 预渲染会把这两份数据写进 HTML，下次打开不用等接口才看到国家和报价 */}
      <BootJson
        id="boot-markets"
        value={
          state.markets.length
            ? {
                dataVersion: state.dataVersion,
                markets: state.markets,
                ...(state.fxUpdatedAt ? { fxUpdatedAt: state.fxUpdatedAt } : {}),
              }
            : null
        }
      />
      <BootJson id="boot-result" value={result} />
      <div className="container pt-6 pb-4">
        <h1 className="font-display text-2xl md:text-3xl font-semibold">{t("seo.homeTitle")}</h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-3xl">{t("landing.sub")}</p>
      </div>

      <QuoteBar
        country={c}
        marketName={marketName}
        shopLabel={shopLabel}
        result={result}
        returnRate={state.returnRate}
        impossibleLabel={
          state.calcLoading || state.marketsLoading ? t("common.loading") : t("result.impossible")
        }
        pending={!result && (state.calcLoading || state.marketsLoading)}
        retailLabel={t("result.retail")}
        marginLabel={t("result.margin")}
        profitLabel={t("result.profit")}
        adjustedLabel={t("result.adjusted")}
        liveLabel={t("workbench.live")}
        snapshot={state.snapshot}
      />

      <div className="container py-6 grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <InputForm state={state} />
        <Waterfall state={state} />
      </div>
    </div>
  );
}

function QuoteBar({
  country,
  marketName,
  shopLabel,
  result,
  returnRate,
  impossibleLabel,
  pending,
  retailLabel,
  marginLabel,
  profitLabel,
  adjustedLabel,
  liveLabel,
  snapshot,
}: {
  country: PublicMarket;
  marketName: string;
  shopLabel: string;
  result: PricingResult | null;
  returnRate: number;
  impossibleLabel: string;
  pending: boolean;
  retailLabel: string;
  marginLabel: string;
  profitLabel: string;
  adjustedLabel: string;
  liveLabel: string;
  snapshot: () => Record<string, unknown>;
}) {
  // 有退货时，金额和利润率都用「调整后」口径，避免一个显示 30%、一个却是扣完退货的利润
  const showAdjusted = !!result && returnRate > 0;
  const profitAmount = result ? (showAdjusted ? result.returnLoss.adjustedProfit : result.revenue.actualProfit) : 0;
  const marginRate = result
    ? showAdjusted
      ? result.returnLoss.adjustedProfitRate
      : result.revenue.profitRate
    : 0;
  const profitTitle = showAdjusted ? adjustedLabel : profitLabel;

  return (
    <div className={`sticky ${STICKY_TOP} z-40 border-y border-border bg-card/95 backdrop-blur-md print:static`}>
      <div className="h-0.5 bg-[linear-gradient(90deg,#0f6b5c,#c8f06a)]" />
      <div className="container py-3 flex items-end justify-between gap-4" aria-live="polite">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground truncate">
            {retailLabel} · {marketName} · {shopLabel}
          </p>
          {result ? (
            <>
              <p className="font-mono-num text-2xl sm:text-3xl font-semibold leading-tight text-primary mt-1 break-all">
                {country.currencySymbol}{result.retailPrice.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                ≈ ¥{(result.retailPrice * country.exchangeRateToCNY).toFixed(2)}
                <span className="hidden sm:inline"> · {liveLabel}</span>
              </p>
            </>
          ) : pending ? (
            <p className="mt-1 text-sm text-muted-foreground">{impossibleLabel}</p>
          ) : (
            <p className="mt-1 text-sm text-destructive flex items-start gap-1.5 max-w-xl">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              {impossibleLabel}
            </p>
          )}
        </div>
        {result && (
          <div className="text-right shrink-0 space-y-2">
            <div className="flex justify-end">
              <ShareButton snapshot={snapshot} countryCode={country.code} />
            </div>
            <p className="text-[11px] text-muted-foreground">{marginLabel}</p>
            <p className="mt-1 inline-flex rounded-md bg-accent px-2 py-1 font-mono-num text-sm font-semibold text-accent-foreground">
              {(marginRate * 100).toFixed(2)}%
            </p>
            <p className="text-[11px] text-muted-foreground mt-1.5">{profitTitle}</p>
            <p className={`font-mono-num text-sm font-semibold ${profitAmount < 0 ? "text-destructive" : ""}`}>
              {country.currencySymbol}{profitAmount.toFixed(2)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function InputForm({ state }: { state: CalculatorState }) {
  const { lang, t } = useI18n();
  const c = state.currentCountry;
  const [templateName, setTemplateName] = useState("");
  const [templateTick, setTemplateTick] = useState(0);
  const templates = listTemplates();
  void templateTick;
  if (!c) return null;
  const waiverNotes = c.fixedFeeWaivers;

  return (
    <form
      className="rounded-lg border border-border bg-card p-4 space-y-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold">{t("form.market")}</h2>
        <Button type="button" variant="ghost" size="sm" onClick={state.loadSample}>
          <Sparkles className="h-4 w-4 mr-1" />
          {t("common.sample")}
        </Button>
      </div>

      {/* 芯片只切换本页市场，不跳到单国页面，这样已填的成本不会丢 */}
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("form.market")}>
        {state.markets.map((country) => {
          const active = country.code === state.countryCode;
          return (
            <button
              key={country.code}
              type="button"
              aria-pressed={active}
              onClick={() => state.setCountryCode(country.code)}
              className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                active ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
              }`}
            >
              {localizedMarket(country.code, lang, lang === "zh" ? country.nameCN : country.name)}
              <span className={`ml-1 text-[10px] ${active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                {country.currency}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        1 {c.currency} = ¥{c.exchangeRateToCNY.toFixed(6).replace(/0+$/, "")}
        {state.fxUpdatedAt ? ` · ${t("common.fxUpdated")} ${state.fxUpdatedAt.slice(0, 10)}` : ""}
        {" · "}
        {t("common.updated")} {c.lastUpdated}
      </p>

      {c.hasBXP && (
        <ToggleRow
          title={t("form.bxp")}
          hint={t("form.bxpHint")}
          checked={state.isBXP}
          onCheckedChange={state.setIsBXP}
        />
      )}
      {c.hasFixedFeeWaiver && (
        <ToggleRow
          title={t("form.waiver")}
          hint={waiverNotes
            .map((fee) => {
              const label = feeLabel(fee.key, lang, fee.label);
              const note = feeWaiver(c.code, fee.key, lang, fee.waiverNote || "");
              return `${label}: ${note}`;
            })
            .join(" ")}
          checked={state.applyFixedFeeWaiver}
          onCheckedChange={state.setApplyFixedFeeWaiver}
        />
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        <Field label={t("form.purchase")}>
          <Input
            type="number"
            min={0}
            step={0.01}
            value={state.purchaseCostCNY}
            onChange={(event) => state.setPurchaseCostCNY(toSafeNumber(event.target.value))}
          />
          <Hint>
            ≈ {c.currencySymbol}
            {state.purchaseCostLocal.toFixed(2)}
          </Hint>
        </Field>
        <Field label={t("form.logistics")}>
          <Input
            type="number"
            min={0}
            step={0.01}
            value={state.logisticsCostCNY}
            onChange={(event) => state.setLogisticsCostCNY(toSafeNumber(event.target.value))}
          />
          <Hint>
            ≈ {c.currencySymbol}
            {state.logisticsCostLocal.toFixed(2)}
          </Hint>
        </Field>
        <Field label={t("form.category")}>
          <Select value={state.category} onValueChange={(value) => state.setCategory(value as Category)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="electronics">{t("form.electronics")}</SelectItem>
              <SelectItem value="other">{t("form.other")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field
          label={
            <span className="flex items-center justify-between gap-2">
              <span>{t("form.commission")}</span>
              {state.commissionOverride !== null && (
                <button type="button" className="text-primary" onClick={() => state.setCommissionOverride(null)}>
                  {t("common.reset")} {(state.defaultCommissionRate * 100).toFixed(2)}%
                </button>
              )}
            </span>
          }
        >
          <Input
            type="number"
            min={0}
            step={0.01}
            value={Math.round(state.commissionRate * 10000) / 100}
            onChange={(event) => state.setCommissionOverride(toSafeNumber(event.target.value) / 100)}
          />
        </Field>
        <Field label={t("form.taxMode")}>
          <Select value={state.taxMode} onValueChange={(value) => state.setTaxMode(value as TaxMode)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="crossborder">{t("form.crossborder")}</SelectItem>
              <SelectItem value="local">{t("form.local")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label={t("form.duty")}>
          <Input
            type="number"
            min={0}
            step={0.01}
            value={Math.round(state.dutyRate * 10000) / 100}
            onChange={(event) => state.setDutyRate(toSafeNumber(event.target.value) / 100)}
          />
          <Hint>
            {fill(t("form.dutyHint"), {
              default: (c.defaultDutyRate * 100).toFixed(0),
              min: (c.dutyRateRange[0] * 100).toFixed(0),
              max: (c.dutyRateRange[1] * 100).toFixed(0),
            })}
          </Hint>
        </Field>
        <Field label={t("form.profit")}>
          <Input
            type="number"
            min={0}
            step={0.01}
            value={Math.round(state.targetProfitRate * 10000) / 100}
            onChange={(event) => state.setTargetProfitRate(toSafeNumber(event.target.value) / 100)}
          />
        </Field>
        <Field label={t("form.return")}>
          <Input
            type="number"
            min={0}
            step={0.01}
            value={Math.round(state.returnRate * 10000) / 100}
            onChange={(event) => state.setReturnRate(Math.min(toSafeNumber(event.target.value), 100) / 100)}
          />
        </Field>
      </div>
      <Hint>{commissionRangeNote(c.code, lang, c.commissionRangeNote)}</Hint>

      <div className="border-t border-border pt-3">
        <button
          type="button"
          className="flex w-full items-center justify-between text-sm font-medium"
          onClick={() => state.setShowAdvanced((open) => !open)}
        >
          {t("common.advanced")}
          {state.showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {state.showAdvanced && (
          <div className="mt-3 space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label={t("form.creator")}>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={Math.round(state.creatorCommissionRate * 10000) / 100}
                  onChange={(event) => state.setCreatorCommissionRate(toSafeNumber(event.target.value) / 100)}
                />
              </Field>
              <Field label={t("form.ads")}>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={Math.round(state.adSpendRate * 10000) / 100}
                  onChange={(event) => state.setAdSpendRate(toSafeNumber(event.target.value) / 100)}
                />
              </Field>
              <Field label={`${t("form.subsidy")} (${c.currency})`}>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={state.platformSubsidy}
                  onChange={(event) => state.setPlatformSubsidy(toSafeNumber(event.target.value))}
                />
              </Field>
              <Field label={`${t("form.discount")} (${c.currency})`}>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={state.sellerDiscount}
                  onChange={(event) => state.setSellerDiscount(toSafeNumber(event.target.value))}
                />
              </Field>
              {c.code !== "ID" && (
                <Field label={`${t("form.buyerShipping")} (${c.currency})`}>
                  <Input
                    type="number"
                    min={0}
                    step={0.01}
                    value={state.buyerShipping}
                    onChange={(e) => state.setBuyerShipping(toSafeNumber(e.target.value))}
                  />
                </Field>
              )}
            </div>

            <p className="text-sm font-medium">{t("common.template")}</p>
            <div className="flex gap-2">
              <Input
                placeholder={t("form.scenarioName")}
                value={templateName}
                onChange={(event) => setTemplateName(event.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  saveTemplate(templateName, state.snapshot());
                  setTemplateName("");
                  setTemplateTick((n) => n + 1);
                  track("save_template", { country: state.countryCode });
                  track("scenario_saved", { country: state.countryCode });
                }}
              >
                <BookmarkPlus className="h-4 w-4 mr-1" />
                {t("common.saveTemplate")}
              </Button>
            </div>
            {templates.length > 0 && (
              <div className="space-y-2">
                {templates.map((tpl) => (
                  <div key={tpl.id} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                    <button
                      type="button"
                      className="text-sm text-left flex-1 hover:text-primary"
                      onClick={() => state.applySnapshot(tpl.payload)}
                    >
                      <FolderOpen className="h-3.5 w-3.5 inline mr-1.5" />
                      {tpl.name}
                    </button>
                    <button
                      type="button"
                      className="text-xs text-muted-foreground"
                      onClick={() => {
                        deleteTemplate(tpl.id);
                        setTemplateTick((n) => n + 1);
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </form>
  );
}

type FlowLine = {
  type: "line";
  key: string;
  label: string;
  amount: number;
  tone: "start" | "out" | "in" | "end";
  note?: string;
};

type FlowStep = FlowLine | { type: "group"; key: string; label: string };

/**
 * 把计算结果排成一条扣减链。
 * 顺序跟卖家看账的顺序一致：售价、成本、税、平台费，最后才是利润。
 * 金额为 0 的可选费用不占一行；被豁免的固定费仍保留，否则开关看不出效果。
 */
function buildWaterfall(state: CalculatorState, t: (key: MsgKey) => string, lang: Lang): FlowStep[] {
  const result = state.result;
  const c = state.currentCountry;
  if (!result || !c) return [];
  const steps: FlowStep[] = [
    {
      type: "line",
      key: "l-retail",
      label: t("result.retail"),
      amount: result.retailPrice,
      tone: "start",
    },
  ];

  if (state.sellerDiscount > 0) {
    steps.push({
      type: "line",
      key: "l-discount",
      label: t("form.discount"),
      amount: state.sellerDiscount,
      tone: "out",
    });
  }

  steps.push({ type: "group", key: "g-costs", label: t("tabs.costs") });
  steps.push({ type: "line", key: "l-purchase", label: t("workbench.purchase"), amount: result.costs.purchaseCost, tone: "out" });
  steps.push({ type: "line", key: "l-logistics", label: t("workbench.logistics"), amount: result.costs.logisticsCost, tone: "out" });

  const taxLines: FlowLine[] = [];
  if (result.taxes.importDuty !== 0) {
    taxLines.push({ type: "line", key: "l-duty", label: t("workbench.duty"), amount: result.taxes.importDuty, tone: "out" });
  }
  if (result.taxes.importVAT !== 0) {
    taxLines.push({
      type: "line",
      key: "l-importVat",
      label: `${t("workbench.importTax")} ${c.vatName}`,
      amount: result.taxes.importVAT,
      tone: "out",
    });
  }
  if (result.taxes.salesVAT !== 0) {
    taxLines.push({
      type: "line",
      key: "l-salesVat",
      label: `${t("workbench.salesTax")} ${c.vatName}`,
      amount: result.taxes.salesVAT,
      tone: "out",
    });
  }
  if (result.taxes.inputVATCredit !== 0) {
    taxLines.push({
      type: "line",
      key: "l-vatCredit",
      label: t("workbench.vatCredit"),
      amount: Math.abs(result.taxes.inputVATCredit),
      tone: "in",
    });
  }
  if (taxLines.length > 0) {
    steps.push({ type: "group", key: "g-taxes", label: t("tabs.taxes") });
    steps.push(...taxLines);
  }

  const feeLines: FlowLine[] = [
    {
      type: "line",
      key: "l-commission",
      label: `${t("workbench.commission")} (${(result.platformFees.commissionRate * 100).toFixed(2)}%)`,
      amount: result.platformFees.commission,
      tone: "out",
    },
  ];
  for (const fee of result.platformFees.percentFees) {
    if (fee.amount !== 0) {
      feeLines.push({
        type: "line",
        key: `l-${fee.key}`,
        label: feeLabel(fee.key, lang, fee.label),
        amount: fee.amount,
        tone: "out",
      });
    }
  }
  if (result.platformFees.transaction > 0) {
    feeLines.push({
      type: "line",
      key: "l-transaction",
      label: t("workbench.transaction"),
      amount: result.platformFees.transaction,
      tone: "out",
    });
  }
  for (const fee of result.platformFees.fixedFees) {
    const source = c.fixedFeeWaivers.find((item) => item.key === fee.key);
    const waived = state.applyFixedFeeWaiver && !!source?.waiverNote && fee.amount === 0;
    if (fee.amount === 0 && !waived) continue;
    feeLines.push({
      type: "line",
      key: `l-${fee.key}`,
      label: feeLabel(fee.key, lang, fee.label),
      amount: fee.amount,
      tone: "out",
      note: waived ? t("workbench.waived") : undefined,
    });
  }
  if (result.platformFees.creatorCommission > 0) {
    feeLines.push({
      type: "line",
      key: "l-creator",
      label: t("form.creator"),
      amount: result.platformFees.creatorCommission,
      tone: "out",
    });
  }
  if (result.platformFees.adSpend > 0) {
    feeLines.push({ type: "line", key: "l-ads", label: t("form.ads"), amount: result.platformFees.adSpend, tone: "out" });
  }
  steps.push({ type: "group", key: "g-platform", label: t("tabs.platform") });
  steps.push(...feeLines);

  steps.push({ type: "group", key: "g-profit", label: t("tabs.revenue") });
  steps.push({
    type: "line",
    key: "l-profit",
    label: t("result.profit"),
    amount: result.revenue.actualProfit,
    tone: "end",
  });
  if (result.returnLoss.returnRate > 0) {
    steps.push({
      type: "line",
      key: "l-return",
      label: `${t("result.returnLoss")} (${(result.returnLoss.returnRate * 100).toFixed(1)}%)`,
      amount: result.returnLoss.returnCost,
      tone: "out",
    });
    steps.push({
      type: "line",
      key: "l-adjusted",
      label: t("result.adjusted"),
      amount: result.returnLoss.adjustedProfit,
      tone: "end",
    });
  }

  return steps;
}

function Waterfall({ state }: { state: CalculatorState }) {
  const { lang, t } = useI18n();
  const c = state.currentCountry;
  const result = state.result;
  if (!c) return null;
  const steps = buildWaterfall(state, t, lang);
  const name = localizedMarket(c.code, lang, lang === "zh" ? c.nameCN : c.name);
  const notes = marketNotes(c.code, lang, c.notes || []);

  if (!result) {
    const waiting = state.calcLoading || state.marketsLoading;
    return (
      <section
        className={
          waiting
            ? "rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground"
            : "rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive flex gap-2"
        }
      >
        {waiting ? (
          t("common.loading")
        ) : (
          <>
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            {t("result.impossible")}
          </>
        )}
      </section>
    );
  }

  const retail = result.retailPrice;

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-border bg-card">
        <header className="px-4 py-3 border-b border-border">
          <h2 className="font-display text-base font-semibold">{t("workbench.flow")}</h2>
          <p className="text-xs text-muted-foreground mt-1">
            {t("result.pretax")} {c.currencySymbol}
            {result.preTaxPrice.toFixed(2)}
            {(state.sellerDiscount > 0 || state.platformSubsidy > 0 || (c.code !== "ID" && state.buyerShipping > 0)) && (
              <>
                {" · "}
                {t("result.buyer")} {c.currencySymbol}
                {result.buyerPays.toFixed(2)}
              </>
            )}
          </p>
        </header>
        <ol className="px-4 py-2">
          {steps.map((step) =>
            step.type === "group" ? (
              <li key={step.key} className="pt-3 pb-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                {step.label}
              </li>
            ) : (
              <FlowRow key={step.key} line={step} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} retail={retail} />
            )
          )}
        </ol>
      </section>

      <ResultFeedback result={result} targetProfitRate={state.targetProfitRate} />

      {notes.length > 0 && (
        <section className="rounded-lg border border-border bg-card px-4 py-3">
          <h2 className="text-sm font-semibold">{fill(t("result.notesTitle"), { market: name })}</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {notes.map((note) => (
              <li key={note}>• {note}</li>
            ))}
          </ul>
          {c.officialDocs && c.officialDocs.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {c.officialDocs.map((doc) => (
                <a
                  key={doc.url}
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-primary underline-offset-2 hover:underline"
                >
                  {officialDocLabel(doc.label, lang, doc.label)}
                </a>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function FlowRow({
  line,
  symbol,
  rate,
  retail,
}: {
  line: FlowLine;
  symbol: string;
  rate: number;
  retail: number;
}) {
  const width = retail > 0 ? Math.min(100, (Math.abs(line.amount) / retail) * 100) : 0;
  const negative = line.amount < 0;
  const sign = line.tone === "out" ? "−" : line.tone === "in" ? "+" : line.tone === "end" ? "=" : "";
  const barClass = line.tone === "in" ? "bg-accent" : line.tone === "start" || line.tone === "end" ? "bg-primary" : "bg-primary/55";
  const rowClass =
    line.tone === "start"
      ? "bg-secondary/70"
      : line.tone === "end"
        ? "bg-accent/45"
        : "";

  return (
    <li className={`grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center py-2 ${rowClass} ${rowClass ? "-mx-2 px-2 rounded-md" : ""}`}>
      <div className="min-w-0">
        <p className="text-sm truncate">
          {line.label}
          {line.note && <span className="ml-2 text-xs text-primary">{line.note}</span>}
        </p>
        <div className="mt-1 h-1.5 rounded-full bg-secondary overflow-hidden">
          <div className={`h-full ${barClass}`} style={{ width: `${line.tone === "start" ? 100 : width}%` }} />
        </div>
      </div>
      <div className={`text-right font-mono-num ${negative ? "text-destructive" : ""}`}>
        <p className="text-sm font-semibold">
          {sign ? `${sign} ` : ""}{symbol}{Math.abs(line.amount).toFixed(2)}
        </p>
        <p className="text-[11px] text-muted-foreground">≈ ¥{(Math.abs(line.amount) * rate).toFixed(2)}</p>
      </div>
    </li>
  );
}

function ToggleRow({
  title,
  hint,
  checked,
  onCheckedChange,
}: {
  title: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/40 px-3 py-2">
      <div>
        <p className="text-sm font-medium">{title}</p>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-muted-foreground">{children}</p>;
}

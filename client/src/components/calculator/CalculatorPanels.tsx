/**
 * 计算器左右栏 UI（输入 + 结果）
 * 被东南亚总计算器、单国计算器复用
 */
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { ResultFeedback } from "@/components/calculator/ResultFeedback";
import { ShareButton } from "@/components/calculator/ShareButton";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { BootJson } from "@/lib/bootJson";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CalculatorState } from "@/hooks/useCalculatorState";
import { toSafeNumber } from "@/hooks/useCalculatorState";
import {
  commissionRangeNote,
  feeLabel,
  feeWaiver,
  marketName,
  marketNotes,
} from "@/lib/countryCopy";
import { useI18n } from "@/lib/i18n";
import type { Category, TaxMode } from "@/lib/pricingTypes";
import { fill } from "@/lib/resultFeedback";
import { deleteTemplate, listTemplates, saveTemplate } from "@/lib/templates";
import { AlertCircle, BookmarkPlus, ChevronDown, ChevronUp, FolderOpen, Sparkles } from "lucide-react";
import { useState } from "react";

export function CalculatorInputs({
  state,
  lockCountry,
}: {
  state: CalculatorState;
  lockCountry?: boolean;
}) {
  const { t, lang } = useI18n();
  const [templateName, setTemplateName] = useState("");
  const [templateTick, setTemplateTick] = useState(0);
  const templates = listTemplates();
  void templateTick; // 保存/删除后强制刷新列表
  const c = state.currentCountry;
  if (!c) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }
  const waiverNotes = c.fixedFeeWaivers;

  return (
    <div className="space-y-5">
      <Card className="border-primary/20 shadow-sm animate-fade-up">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t("form.market")}</CardTitle>
          <CardDescription>
            {t("common.updated")}: {c.lastUpdated}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!lockCountry && (
            <Select value={state.countryCode} onValueChange={state.setCountryCode}>
              <SelectTrigger className="h-11 font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {state.markets.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {marketName(country.code, lang, lang === "zh" ? country.nameCN : country.name)} · {country.currencySymbol}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <p className="text-xs text-muted-foreground">
            1 {c.currency} = ¥{c.exchangeRateToCNY.toFixed(6).replace(/0+$/, "")}
            {state.fxUpdatedAt ? ` · ${t("common.fxUpdated")} ${state.fxUpdatedAt.slice(0, 10)}` : ""}
          </p>

          {c.hasBXP && (
            <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/40 p-3">
              <div>
                <p className="text-sm font-medium">{t("form.bxp")}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t("form.bxpHint")}</p>
              </div>
              <Switch checked={state.isBXP} onCheckedChange={state.setIsBXP} />
            </div>
          )}

          {c.hasFixedFeeWaiver && (
            <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/40 p-3">
              <div>
                <p className="text-sm font-medium">{t("form.waiver")}</p>
                {waiverNotes.map((fee) => (
                  <p key={fee.key} className="text-xs text-muted-foreground mt-0.5">
                    {feeLabel(fee.key, lang, fee.label)}: {feeWaiver(c.code, fee.key, lang, fee.waiverNote || "")}
                  </p>
                ))}
              </div>
              <Switch checked={state.applyFixedFeeWaiver} onCheckedChange={state.setApplyFixedFeeWaiver} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm animate-fade-up" style={{ animationDelay: "0.05s" }}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-lg">{t("form.basics")}</CardTitle>
            <Button variant="ghost" size="sm" onClick={state.loadSample}>
              <Sparkles className="h-4 w-4 mr-1" />
              {t("common.sample")}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field label={t("form.purchase")}>
            <Input
              type="number"
              min={0}
              value={state.purchaseCostCNY}
              onChange={(e) => state.setPurchaseCostCNY(toSafeNumber(e.target.value))}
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
              value={state.logisticsCostCNY}
              onChange={(e) => state.setLogisticsCostCNY(toSafeNumber(e.target.value))}
            />
            <Hint>
              ≈ {c.currencySymbol}
              {state.logisticsCostLocal.toFixed(2)}
            </Hint>
          </Field>
          <Field label={t("form.category")}>
            <Select value={state.category} onValueChange={(v) => state.setCategory(v as Category)}>
              <SelectTrigger>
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
              <span className="flex w-full items-center justify-between gap-2">
                <span>{t("form.commission")}</span>
                {state.commissionOverride !== null && (
                  <button type="button" className="text-xs text-primary" onClick={() => state.setCommissionOverride(null)}>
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
              onChange={(e) => state.setCommissionOverride(toSafeNumber(e.target.value) / 100)}
            />
            <Hint>{commissionRangeNote(c.code, lang, c.commissionRangeNote)}</Hint>
          </Field>
        </CardContent>
      </Card>

      <Card className="shadow-sm animate-fade-up" style={{ animationDelay: "0.1s" }}>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t("form.taxMargin")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field label={t("form.taxMode")}>
            <Select value={state.taxMode} onValueChange={(v) => state.setTaxMode(v as TaxMode)}>
              <SelectTrigger>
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
              value={Math.round(state.dutyRate * 10000) / 100}
              onChange={(e) => state.setDutyRate(toSafeNumber(e.target.value) / 100)}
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
              value={Math.round(state.targetProfitRate * 10000) / 100}
              onChange={(e) => state.setTargetProfitRate(toSafeNumber(e.target.value) / 100)}
            />
          </Field>
          <Field label={t("form.return")}>
            <Input
              type="number"
              min={0}
              value={Math.round(state.returnRate * 10000) / 100}
              onChange={(e) => state.setReturnRate(Math.min(toSafeNumber(e.target.value), 100) / 100)}
            />
          </Field>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="pb-2">
          <button
            type="button"
            className="flex w-full items-center justify-between text-left"
            onClick={() => state.setShowAdvanced((v) => !v)}
          >
            <CardTitle className="text-lg">{t("common.advanced")}</CardTitle>
            {state.showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </CardHeader>
        {state.showAdvanced && (
          <CardContent className="space-y-4">
            <Field label={t("form.creator")}>
              <Input
                type="number"
                min={0}
                value={Math.round(state.creatorCommissionRate * 10000) / 100}
                onChange={(e) => state.setCreatorCommissionRate(toSafeNumber(e.target.value) / 100)}
              />
            </Field>
            <Field label={t("form.ads")}>
              <Input
                type="number"
                min={0}
                value={Math.round(state.adSpendRate * 10000) / 100}
                onChange={(e) => state.setAdSpendRate(toSafeNumber(e.target.value) / 100)}
              />
            </Field>
            <Field label={`${t("form.subsidy")} (${c.currency})`}>
              <Input
                type="number"
                min={0}
                value={state.platformSubsidy}
                onChange={(e) => state.setPlatformSubsidy(toSafeNumber(e.target.value))}
              />
            </Field>
            <Field label={`${t("form.discount")} (${c.currency})`}>
              <Input
                type="number"
                min={0}
                value={state.sellerDiscount}
                onChange={(e) => state.setSellerDiscount(toSafeNumber(e.target.value))}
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

            <Separator />
            <p className="text-sm font-medium">{t("common.template")}</p>
            <div className="flex gap-2">
              <Input
                placeholder={t("form.scenarioName")}
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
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
          </CardContent>
        )}
      </Card>
    </div>
  );
}

export function CalculatorResults({ state }: { state: CalculatorState }) {
  const { t, lang } = useI18n();
  const c = state.currentCountry;
  const result = state.result;
  const boot = (
    <>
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
    </>
  );
  if (!c) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  if (!result) {
    const waiting = state.calcLoading || state.marketsLoading;
    return (
      <>
        {boot}
        {waiting ? (
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        ) : (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                {t("result.impossible")}
              </CardTitle>
            </CardHeader>
          </Card>
        )}
      </>
    );
  }

  return (
    <div className="space-y-5">
      {boot}
      <Card className="shadow-md border-primary/25 animate-rise-in overflow-hidden">
        <div className="h-1.5 bg-[linear-gradient(90deg,#0f6b5c,#c8f06a)]" />
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-2xl">{t("result.title")}</CardTitle>
              <CardDescription>
                {marketName(c.code, lang, lang === "zh" ? c.nameCN : c.name)}
                {c.hasBXP ? (state.isBXP ? " · BXP" : " · non-BXP") : ""}
                {state.taxMode === "local" ? ` · ${t("form.local")}` : ` · ${t("form.crossborder")}`}
              </CardDescription>
            </div>
            <ShareButton snapshot={state.snapshot} countryCode={state.countryCode} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Row label={t("result.retail")}>
            <CurrencyDisplay
              amount={result.retailPrice}
              currencySymbol={c.currencySymbol}
              exchangeRateToCNY={c.exchangeRateToCNY}
              size="xl"
              className="text-primary"
            />
          </Row>
          <Separator />
          <Row label={t("result.pretax")}>
            <CurrencyDisplay amount={result.preTaxPrice} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="lg" />
          </Row>
          {(state.sellerDiscount > 0 || state.platformSubsidy > 0 || (c.code !== "ID" && state.buyerShipping > 0)) && (
            <>
              <Separator />
              <Row label={t("result.buyer")}>
                <CurrencyDisplay amount={result.buyerPays} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="lg" />
              </Row>
            </>
          )}
          <div className="rounded-md bg-accent/40 p-4 space-y-2">
            {/* 有退货时主结果直接展示调整后利润/利润率，与反推目标一致 */}
            <Row label={result.returnLoss.returnRate > 0 ? t("result.adjusted") : t("result.profit")}>
              <CurrencyDisplay
                amount={
                  result.returnLoss.returnRate > 0
                    ? result.returnLoss.adjustedProfit
                    : result.revenue.actualProfit
                }
                currencySymbol={c.currencySymbol}
                exchangeRateToCNY={c.exchangeRateToCNY}
                size="lg"
              />
            </Row>
            <Row label={t("result.margin")}>
              <span className="font-mono-num text-xl font-semibold">
                {(
                  (result.returnLoss.returnRate > 0
                    ? result.returnLoss.adjustedProfitRate
                    : result.revenue.profitRate) * 100
                ).toFixed(2)}
                %
              </span>
            </Row>
          </div>
          {result.returnLoss.returnRate > 0 && (
            <div className="rounded-md border border-border bg-card p-4 space-y-2">
              <Row label={t("result.profit")}>
                <CurrencyDisplay amount={result.revenue.actualProfit} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="md" />
              </Row>
              <Row label={`${t("result.returnLoss")} (${(result.returnLoss.returnRate * 100).toFixed(1)}%)`}>
                <CurrencyDisplay amount={result.returnLoss.returnCost} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="md" />
              </Row>
            </div>
          )}
        </CardContent>
      </Card>

      <ResultFeedback result={result} targetProfitRate={state.targetProfitRate} />

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">{t("result.feeBreakdown")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="platform">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="costs">{t("tabs.costs")}</TabsTrigger>
              <TabsTrigger value="taxes">{t("tabs.taxes")}</TabsTrigger>
              <TabsTrigger value="platform">{t("tabs.platform")}</TabsTrigger>
              <TabsTrigger value="revenue">{t("tabs.revenue")}</TabsTrigger>
            </TabsList>
            <TabsContent value="costs" className="space-y-2 mt-4">
              <FeeRow label={t("workbench.purchase")} amount={result.costs.purchaseCost} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              <FeeRow label={t("workbench.logistics")} amount={result.costs.logisticsCost} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              <Separator />
              <FeeRow label={t("result.totalCost")} amount={result.costs.totalCost} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} bold />
            </TabsContent>
            <TabsContent value="taxes" className="space-y-2 mt-4">
              <FeeRow label={t("workbench.duty")} amount={result.taxes.importDuty} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              <FeeRow label={`${t("workbench.importTax")} ${c.vatName}`} amount={result.taxes.importVAT} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              <FeeRow label={`${t("workbench.salesTax")} ${c.vatName}`} amount={result.taxes.salesVAT} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              {result.taxes.inputVATCredit !== 0 && (
                <FeeRow label={t("workbench.vatCredit")} amount={result.taxes.inputVATCredit} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              )}
              <Separator />
              <FeeRow label={t("result.totalTax")} amount={result.taxes.totalTax} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} bold />
            </TabsContent>
            <TabsContent value="platform" className="space-y-2 mt-4">
              <FeeRow label={`${t("workbench.commission")} (${(result.platformFees.commissionRate * 100).toFixed(2)}%)`} amount={result.platformFees.commission} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              {result.platformFees.percentFees.map((fee) => (
                <FeeRow key={fee.key} label={feeLabel(fee.key, lang, fee.label)} amount={fee.amount} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              ))}
              {result.platformFees.transaction > 0 && (
                <FeeRow label={t("workbench.transaction")} amount={result.platformFees.transaction} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              )}
              {result.platformFees.fixedFees.map((fee) => (
                <FeeRow key={fee.key} label={feeLabel(fee.key, lang, fee.label)} amount={fee.amount} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              ))}
              {result.platformFees.creatorCommission > 0 && (
                <FeeRow label={t("form.creator")} amount={result.platformFees.creatorCommission} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              )}
              {result.platformFees.adSpend > 0 && (
                <FeeRow label={t("form.ads")} amount={result.platformFees.adSpend} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              )}
              <Separator />
              <FeeRow label={t("result.feesTotal")} amount={result.platformFees.totalFees} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} bold />
            </TabsContent>
            <TabsContent value="revenue" className="space-y-2 mt-4">
              <FeeRow label={t("result.netRevenue")} amount={result.revenue.actualRevenue} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} />
              <FeeRow label={t("result.netProfit")} amount={result.revenue.actualProfit} symbol={c.currencySymbol} rate={c.exchangeRateToCNY} bold />
              <div className="flex justify-between py-2 text-sm">
                <span>{t("result.margin")}</span>
                <span className="font-mono-num font-semibold">{(result.revenue.profitRate * 100).toFixed(2)}%</span>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {(() => {
        const notes = marketNotes(c.code, lang, c.notes || []);
        if (notes.length === 0) return null;
        const name = marketName(c.code, lang, lang === "zh" ? c.nameCN : c.name);
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{fill(t("result.notesTitle"), { market: name })}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                {notes.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        );
      })()}
    </div>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="w-full">{label}</Label>
      {children}
    </div>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-muted-foreground">{children}</p>;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function FeeRow({
  label,
  amount,
  symbol,
  rate,
  bold,
}: {
  label: string;
  amount: number;
  symbol: string;
  rate: number;
  bold?: boolean;
}) {
  return (
    <div className={`flex justify-between items-center py-1.5 ${bold ? "font-semibold" : ""}`}>
      <span className="text-sm">{label}</span>
      <CurrencyDisplay amount={amount} currencySymbol={symbol} exchangeRateToCNY={rate} size={bold ? "md" : "sm"} />
    </div>
  );
}

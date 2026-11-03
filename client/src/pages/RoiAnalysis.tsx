import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toSafeNumber } from "@/hooks/useCalculatorState";
import { COUNTRIES, COUNTRY_LIST, getDefaultCommissionRate, type Category } from "@/lib/countryConfig";
import { useI18n } from "@/lib/i18n";
import { analyzeRoi, type TaxMode } from "@/lib/pricing";
import { roiPath } from "@/lib/routes";
import { useMemo, useState } from "react";

export default function RoiAnalysis() {
  const { lang, t } = useI18n();
  const [countryCode, setCountryCode] = useState("TH");
  const [retailPrice, setRetailPrice] = useState(300);
  const [purchaseCostCNY, setPurchaseCostCNY] = useState(20);
  const [logisticsCostCNY, setLogisticsCostCNY] = useState(5.5);
  const [category, setCategory] = useState<Category>("other");
  const [creatorCommissionRate, setCreatorCommissionRate] = useState(0.08);
  const [adSpendRate, setAdSpendRate] = useState(0.15);
  const [returnRate, setReturnRate] = useState(0.05);
  const [dutyRate, setDutyRate] = useState(0.3);
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");

  const c = COUNTRIES[countryCode];
  const analysis = useMemo(
    () =>
      analyzeRoi({
        countryCode,
        retailPrice,
        purchaseCost: purchaseCostCNY / c.exchangeRateToCNY,
        logisticsCost: logisticsCostCNY / c.exchangeRateToCNY,
        category,
        commissionRate: getDefaultCommissionRate(c, category, true),
        dutyRate,
        targetProfitRate: 0,
        platformSubsidy: 0,
        sellerDiscount: 0,
        isBXP: true,
        applyFixedFeeWaiver: false,
        taxMode,
        returnRate,
        creatorCommissionRate,
        adSpendRate,
      }),
    [countryCode, retailPrice, purchaseCostCNY, logisticsCostCNY, category, creatorCommissionRate, adSpendRate, returnRate, dutyRate, taxMode, c]
  );

  return (
    <SiteShell showPrint>
      <PageMeta title={t("roi.title")} description={t("roi.sub")} path={roiPath(lang)} lang={lang} />
      <div className="container py-8 grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h1 className="font-display text-3xl font-semibold">{t("roi.title")}</h1>
          <p className="text-muted-foreground">{t("roi.sub")}</p>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Field label={t("form.market")}>
                <Select value={countryCode} onValueChange={setCountryCode}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COUNTRY_LIST.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {lang === "zh" ? country.nameCN : country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t("reverse.price")}>
                <Input type="number" value={retailPrice} onChange={(e) => setRetailPrice(toSafeNumber(e.target.value))} />
              </Field>
              <Field label={t("form.purchase")}>
                <Input type="number" value={purchaseCostCNY} onChange={(e) => setPurchaseCostCNY(toSafeNumber(e.target.value))} />
              </Field>
              <Field label={t("form.logistics")}>
                <Input type="number" value={logisticsCostCNY} onChange={(e) => setLogisticsCostCNY(toSafeNumber(e.target.value))} />
              </Field>
              <Field label={t("form.creator")}>
                <Input type="number" value={Math.round(creatorCommissionRate * 10000) / 100} onChange={(e) => setCreatorCommissionRate(toSafeNumber(e.target.value) / 100)} />
              </Field>
              <Field label={t("form.ads")}>
                <Input type="number" value={Math.round(adSpendRate * 10000) / 100} onChange={(e) => setAdSpendRate(toSafeNumber(e.target.value) / 100)} />
              </Field>
              <Field label={t("form.return")}>
                <Input type="number" value={Math.round(returnRate * 10000) / 100} onChange={(e) => setReturnRate(toSafeNumber(e.target.value) / 100)} />
              </Field>
              <Field label={t("form.duty")}>
                <Input type="number" value={Math.round(dutyRate * 10000) / 100} onChange={(e) => setDutyRate(toSafeNumber(e.target.value) / 100)} />
              </Field>
              <Field label={t("form.category")}>
                <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="electronics">{t("form.electronics")}</SelectItem>
                    <SelectItem value="other">{t("form.other")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t("form.taxMode")}>
                <Select value={taxMode} onValueChange={(v) => setTaxMode(v as TaxMode)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="crossborder">{t("form.crossborder")}</SelectItem>
                    <SelectItem value="local">{t("form.local")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{lang === "zh" ? "保本指标" : "Break-even metrics"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis ? (
                <>
                  <Metric
                    label={lang === "zh" ? "保本 ROAS" : "Break-even ROAS"}
                    value={Number.isFinite(analysis.breakEvenRoas) ? `${analysis.breakEvenRoas.toFixed(2)}x` : "∞"}
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{lang === "zh" ? "单件最大广告预算" : "Max ad budget / unit"}</span>
                    <CurrencyDisplay amount={analysis.maxAdBudget} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="lg" className="text-primary" />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{lang === "zh" ? "当前广告占比下利润" : "Profit at current ad %"}</span>
                    <CurrencyDisplay
                      amount={analysis.withAds?.returnLoss.adjustedProfit ?? 0}
                      currencySymbol={c.currencySymbol}
                      exchangeRateToCNY={c.exchangeRateToCNY}
                      size="lg"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {lang === "zh"
                      ? "保本 ROAS = 售价 ÷（扣完平台费、达人佣金、退货后的单件贡献）。广告花费低于该预算才不亏。"
                      : "Break-even ROAS = price ÷ contribution after platform fees, creator commission and returns."}
                  </p>
                </>
              ) : (
                <p className="text-destructive">{t("result.impossible")}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </SiteShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-accent/35 p-4">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="font-mono-num text-3xl font-semibold mt-1">{value}</div>
    </div>
  );
}

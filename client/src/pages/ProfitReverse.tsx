import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { ResultFeedback } from "@/components/calculator/ResultFeedback";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toSafeNumber } from "@/hooks/useCalculatorState";
import { useMarkets } from "@/hooks/useMarkets";
import { marketName } from "@/lib/countryCopy";
import { useI18n } from "@/lib/i18n";
import { apiEvaluate } from "@/lib/pricingApi";
import type { Category, PricingResult, TaxMode } from "@/lib/pricingTypes";
import { fill } from "@/lib/resultFeedback";
import { reversePath } from "@/lib/routes";
import { useEffect, useState } from "react";

/**
 * 已知售价 → 倒推利润（服务端 /api/evaluate）
 */
export default function ProfitReverse() {
  const { lang, t } = useI18n();
  const { markets, byCode } = useMarkets();
  const [countryCode, setCountryCode] = useState("TH");
  const [retailPrice, setRetailPrice] = useState(300);
  const [purchaseCostCNY, setPurchaseCostCNY] = useState(20);
  const [logisticsCostCNY, setLogisticsCostCNY] = useState(5.5);
  const [category, setCategory] = useState<Category>("other");
  const [creatorCommissionRate, setCreatorCommissionRate] = useState(0.08);
  const [adSpendRate, setAdSpendRate] = useState(0.1);
  const [returnRate, setReturnRate] = useState(0.05);
  const [dutyRate, setDutyRate] = useState(0.3);
  const [dutyReady, setDutyReady] = useState(false);
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [isBXP, setIsBXP] = useState(true);
  const [result, setResult] = useState<PricingResult | null>(null);

  const c = byCode(countryCode);
  const cCode = c?.code;
  const cFx = c?.exchangeRateToCNY;

  useEffect(() => {
    if (!c) return;
    if (!dutyReady) {
      setDutyRate(c.defaultDutyRate);
      setDutyReady(true);
    }
  }, [c, dutyReady]);

  useEffect(() => {
    if (!c) return;
    setDutyRate(c.defaultDutyRate);
  }, [countryCode]); // eslint-disable-line react-hooks/exhaustive-deps -- 仅切国家时重置关税

  useEffect(() => {
    if (!cCode) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      apiEvaluate({
        countryCode,
        retailPrice,
        purchaseCostCNY,
        logisticsCostCNY,
        category,
        dutyRate,
        targetProfitRate: 0,
        platformSubsidy: 0,
        sellerDiscount: 0,
        isBXP,
        applyFixedFeeWaiver: false,
        taxMode,
        returnRate,
        creatorCommissionRate,
        adSpendRate,
      })
        .then((next) => {
          if (!cancelled) setResult(next);
        })
        .catch(() => {
          if (!cancelled) setResult(null);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    cCode,
    cFx,
    countryCode,
    retailPrice,
    purchaseCostCNY,
    logisticsCostCNY,
    category,
    creatorCommissionRate,
    adSpendRate,
    returnRate,
    dutyRate,
    taxMode,
    isBXP,
  ]);

  return (
    <SiteShell showPrint>
      <PageMeta title={t("reverse.title")} description={t("reverse.sub")} path={reversePath(lang)} lang={lang} />
      <div className="container py-8 grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h1 className="font-display text-3xl font-semibold">{t("reverse.title")}</h1>
          <p className="text-muted-foreground">{t("reverse.sub")}</p>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Field label={t("form.market")}>
                <Select value={countryCode} onValueChange={setCountryCode}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {markets.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {marketName(country.code, lang, lang === "zh" ? country.nameCN : country.name)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              {c?.hasBXP && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/40 p-3">
                  <div>
                    <p className="text-sm font-medium">{t("form.bxp")}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t("form.bxpHint")}</p>
                  </div>
                  <Switch checked={isBXP} onCheckedChange={setIsBXP} />
                </div>
              )}
              <Field label={t("reverse.price")}>
                <Input type="number" value={retailPrice} onChange={(e) => setRetailPrice(toSafeNumber(e.target.value))} />
              </Field>
              <Field label={t("form.purchase")}>
                <Input type="number" value={purchaseCostCNY} onChange={(e) => setPurchaseCostCNY(toSafeNumber(e.target.value))} />
              </Field>
              <Field label={t("form.logistics")}>
                <Input type="number" value={logisticsCostCNY} onChange={(e) => setLogisticsCostCNY(toSafeNumber(e.target.value))} />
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
                {c && (
                  <p className="text-xs text-muted-foreground">
                    {fill(t("form.dutyHint"), {
                      default: (c.defaultDutyRate * 100).toFixed(0),
                      min: (c.dutyRateRange[0] * 100).toFixed(0),
                      max: (c.dutyRateRange[1] * 100).toFixed(0),
                    })}
                  </p>
                )}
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

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>{t("result.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {c && result ? (
              <>
                <Row label={returnRate > 0 ? t("result.adjusted") : t("result.profit")}>
                  <CurrencyDisplay
                    amount={returnRate > 0 ? result.returnLoss.adjustedProfit : result.revenue.actualProfit}
                    currencySymbol={c.currencySymbol}
                    exchangeRateToCNY={c.exchangeRateToCNY}
                    size="xl"
                    className="text-primary"
                  />
                </Row>
                <Row label={t("result.margin")}>
                  <span className="font-mono-num text-2xl font-semibold">
                    {(
                      (returnRate > 0 ? result.returnLoss.adjustedProfitRate : result.revenue.profitRate) * 100
                    ).toFixed(2)}
                    %
                  </span>
                </Row>
                {returnRate > 0 && (
                  <Row label={t("result.profit")}>
                    <CurrencyDisplay amount={result.revenue.actualProfit} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="md" />
                  </Row>
                )}
                <Row label={t("reverse.feesMarketing")}>
                  <CurrencyDisplay amount={result.platformFees.totalFees} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="md" />
                </Row>
                <ResultFeedback result={result} targetProfitRate={0} />
              </>
            ) : (
              <p className="text-destructive">{c ? t("result.impossible") : t("common.loading")}</p>
            )}
          </CardContent>
        </Card>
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

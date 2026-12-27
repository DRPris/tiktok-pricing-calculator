import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toSafeNumber } from "@/hooks/useCalculatorState";
import { useMarkets } from "@/hooks/useMarkets";
import { track } from "@/lib/analytics";
import { marketName } from "@/lib/countryCopy";
import { useI18n } from "@/lib/i18n";
import { apiRoi } from "@/lib/pricingApi";
import type { Category, RoiResponse, TaxMode } from "@/lib/pricingTypes";
import { fill } from "@/lib/resultFeedback";
import { roiPath } from "@/lib/routes";
import { useEffect, useRef, useState } from "react";

/**
 * ROI / 保本 ROAS 分析（服务端 /api/roi）
 */
export default function RoiAnalysis() {
  const { lang, t } = useI18n();
  const { markets, byCode } = useMarkets();
  const [countryCode, setCountryCode] = useState("TH");
  const [retailPrice, setRetailPrice] = useState(300);
  const [purchaseCostCNY, setPurchaseCostCNY] = useState(20);
  const [logisticsCostCNY, setLogisticsCostCNY] = useState(5.5);
  const [category, setCategory] = useState<Category>("other");
  const [creatorCommissionRate, setCreatorCommissionRate] = useState(0.08);
  const [adSpendRate, setAdSpendRate] = useState(0.15);
  const [returnRate, setReturnRate] = useState(0.05);
  const [dutyRate, setDutyRate] = useState(0.3);
  const [dutyReady, setDutyReady] = useState(false);
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [isBXP, setIsBXP] = useState(true);
  const [analysis, setAnalysis] = useState<RoiResponse | null>(null);

  const c = byCode(countryCode);
  const cCode = c?.code;
  const cFx = c?.exchangeRateToCNY;

  // 首次 markets 到位后按该国政策初始化关税（避免首屏一直停在 0.3）
  useEffect(() => {
    if (!c || dutyReady) return;
    setDutyRate(c.defaultDutyRate);
    setDutyReady(true);
  }, [c, dutyReady]);

  useEffect(() => {
    if (!c) return;
    setDutyRate(c.defaultDutyRate);
  }, [countryCode]); // eslint-disable-line react-hooks/exhaustive-deps -- 仅切国家时重置关税

  useEffect(() => {
    if (!cCode) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      apiRoi({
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
          if (!cancelled) setAnalysis(next);
        })
        .catch(() => {
          if (!cancelled) setAnalysis(null);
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

  const trackedRoasRef = useRef<number | null>(null);
  useEffect(() => {
    if (!analysis) return;
    const roas = analysis.breakEvenRoas;
    if (!Number.isFinite(roas)) return;
    const rounded = Math.round(roas * 100) / 100;
    if (trackedRoasRef.current === rounded) return;
    trackedRoasRef.current = rounded;
    track("roi_analysis_calculate", {
      country: countryCode,
      break_even_roas: rounded,
      ad_spend_rate: adSpendRate,
    });
  }, [analysis, countryCode, adSpendRate]);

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
              <CardTitle>{t("roi.metrics")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {c && analysis ? (
                <>
                  <Metric
                    label={t("roi.breakEvenRoas")}
                    value={Number.isFinite(analysis.breakEvenRoas) ? `${analysis.breakEvenRoas.toFixed(2)}x` : "∞"}
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{t("roi.maxAd")}</span>
                    <CurrencyDisplay amount={analysis.maxAdBudget} currencySymbol={c.currencySymbol} exchangeRateToCNY={c.exchangeRateToCNY} size="lg" className="text-primary" />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{t("roi.profitAtAd")}</span>
                    <CurrencyDisplay
                      amount={analysis.withAds?.returnLoss.adjustedProfit ?? 0}
                      currencySymbol={c.currencySymbol}
                      exchangeRateToCNY={c.exchangeRateToCNY}
                      size="lg"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{t("roi.breakEvenHint")}</p>
                </>
              ) : (
                <p className="text-destructive">{c ? t("result.impossible") : t("common.loading")}</p>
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

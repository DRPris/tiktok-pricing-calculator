import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toSafeNumber } from "@/hooks/useCalculatorState";
import { COUNTRY_LIST, getDefaultCommissionRate, type Category } from "@/lib/countryConfig";
import { useI18n } from "@/lib/i18n";
import { calculatePricing, type TaxMode } from "@/lib/pricing";
import { multiPath } from "@/lib/routes";
import { useMemo, useState } from "react";

export default function MultiCountry() {
  const { lang, t } = useI18n();
  const [purchaseCostCNY, setPurchaseCostCNY] = useState(20);
  const [logisticsCostCNY, setLogisticsCostCNY] = useState(5.5);
  const [category, setCategory] = useState<Category>("other");
  const [targetProfitRate, setTargetProfitRate] = useState(0.3);
  const [returnRate, setReturnRate] = useState(0.05);
  const [creatorCommissionRate, setCreatorCommissionRate] = useState(0.08);
  const [adSpendRate, setAdSpendRate] = useState(0);
  const [dutyRate, setDutyRate] = useState(0.3);
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [selected, setSelected] = useState<string[]>(COUNTRY_LIST.map((c) => c.code));

  const rows = useMemo(() => {
    return COUNTRY_LIST.filter((c) => selected.includes(c.code)).map((c) => {
      const result = calculatePricing({
        countryCode: c.code,
        purchaseCost: purchaseCostCNY / c.exchangeRateToCNY,
        logisticsCost: logisticsCostCNY / c.exchangeRateToCNY,
        category,
        commissionRate: getDefaultCommissionRate(c, category, true),
        dutyRate,
        targetProfitRate,
        platformSubsidy: 0,
        sellerDiscount: 0,
        isBXP: true,
        applyFixedFeeWaiver: false,
        taxMode,
        returnRate,
        creatorCommissionRate,
        adSpendRate,
      });
      return { country: c, result };
    });
  }, [purchaseCostCNY, logisticsCostCNY, category, targetProfitRate, returnRate, creatorCommissionRate, adSpendRate, dutyRate, taxMode, selected]);

  const toggle = (code: string) => {
    setSelected((prev) => (prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code]));
  };

  return (
    <SiteShell showPrint>
      <PageMeta title={t("multi.title")} description={t("multi.sub")} path={multiPath(lang)} lang={lang} />
      <div className="container py-8 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">{t("multi.title")}</h1>
          <p className="text-muted-foreground mt-1">{t("multi.sub")}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{lang === "zh" ? "统一商品参数" : "Shared product inputs"}</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-3 gap-4">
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
            <Field label={t("form.profit")}>
              <Input type="number" value={Math.round(targetProfitRate * 10000) / 100} onChange={(e) => setTargetProfitRate(toSafeNumber(e.target.value) / 100)} />
            </Field>
            <Field label={t("form.return")}>
              <Input type="number" value={Math.round(returnRate * 10000) / 100} onChange={(e) => setReturnRate(toSafeNumber(e.target.value) / 100)} />
            </Field>
            <Field label={t("form.creator")}>
              <Input type="number" value={Math.round(creatorCommissionRate * 10000) / 100} onChange={(e) => setCreatorCommissionRate(toSafeNumber(e.target.value) / 100)} />
            </Field>
            <Field label={t("form.ads")}>
              <Input type="number" value={Math.round(adSpendRate * 10000) / 100} onChange={(e) => setAdSpendRate(toSafeNumber(e.target.value) / 100)} />
            </Field>
            <Field label={t("form.duty")}>
              <Input type="number" value={Math.round(dutyRate * 10000) / 100} onChange={(e) => setDutyRate(toSafeNumber(e.target.value) / 100)} />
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

        <div className="flex flex-wrap gap-2">
          {COUNTRY_LIST.map((c) => (
            <Button key={c.code} size="sm" variant={selected.includes(c.code) ? "default" : "outline"} onClick={() => toggle(c.code)}>
              {lang === "zh" ? c.nameCN : c.name}
            </Button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-secondary/40">
                <th className="text-left p-3">{lang === "zh" ? "市场" : "Market"}</th>
                <th className="text-right p-3">{t("result.retail")}</th>
                <th className="text-right p-3">≈ ¥</th>
                <th className="text-right p-3">{t("result.profit")}</th>
                <th className="text-right p-3">{t("result.adjusted")}</th>
                <th className="text-right p-3">{lang === "zh" ? "平台费" : "Fees"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ country, result }) => (
                <tr key={country.code} className="border-b last:border-0">
                  <td className="p-3 font-medium">{lang === "zh" ? country.nameCN : country.name}</td>
                  {result ? (
                    <>
                      <td className="p-3 text-right font-mono-num">{country.currencySymbol}{result.retailPrice.toFixed(2)}</td>
                      <td className="p-3 text-right font-mono-num">{(result.retailPrice * country.exchangeRateToCNY).toFixed(2)}</td>
                      <td className="p-3 text-right font-mono-num">{country.currencySymbol}{result.revenue.actualProfit.toFixed(2)}</td>
                      <td className="p-3 text-right font-mono-num">{country.currencySymbol}{result.returnLoss.adjustedProfit.toFixed(2)}</td>
                      <td className="p-3 text-right font-mono-num">{country.currencySymbol}{result.platformFees.totalFees.toFixed(2)}</td>
                    </>
                  ) : (
                    <td colSpan={5} className="p-3 text-destructive text-right">{t("result.impossible")}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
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

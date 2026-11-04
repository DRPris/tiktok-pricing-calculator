import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { track } from "@/lib/analytics";
import { COUNTRIES, COUNTRY_LIST, getDefaultCommissionRate, getDefaultDutyRate, type Category } from "@/lib/countryConfig";
import { marketName } from "@/lib/countryCopy";
import { useI18n } from "@/lib/i18n";
import { calculatePricing, type TaxMode } from "@/lib/pricing";
import { fill } from "@/lib/resultFeedback";
import { batchPath } from "@/lib/routes";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";

type BatchRow = {
  line: number;
  purchase: number;
  logistics: number;
  margin: number;
  retail?: number;
  profit?: number;
  ok: boolean;
  error?: string;
};

export default function BatchCalculator() {
  const { lang, t } = useI18n();
  const [countryCode, setCountryCode] = useState("TH");
  const [category, setCategory] = useState<Category>("other");
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [text, setText] = useState("20, 5.5, 30\n25, 6, 35\n18, 5, 25");
  const [rows, setRows] = useState<BatchRow[]>([]);

  const c = COUNTRIES[countryCode];

  const run = () => {
    const next: BatchRow[] = text
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split(/[,，\t ]+/).map((x) => Number(x));
        const purchase = parts[0];
        const logistics = parts[1] ?? 0;
        const marginPct = parts[2] ?? 30;
        if (![purchase, logistics, marginPct].every((n) => Number.isFinite(n) && n >= 0)) {
          return { line: idx + 1, purchase: 0, logistics: 0, margin: 0, ok: false, error: "invalid" };
        }
        // 批量页简化假设：政策默认关税、退货 5%、BXP 开、达人/广告 0（细调请用单国页）
        const result = calculatePricing({
          countryCode,
          purchaseCost: purchase / c.exchangeRateToCNY,
          logisticsCost: logistics / c.exchangeRateToCNY,
          category,
          commissionRate: getDefaultCommissionRate(c, category, true),
          dutyRate: getDefaultDutyRate(c),
          targetProfitRate: marginPct / 100,
          platformSubsidy: 0,
          sellerDiscount: 0,
          isBXP: true,
          applyFixedFeeWaiver: false,
          taxMode,
          returnRate: 0.05,
          creatorCommissionRate: 0,
          adSpendRate: 0,
        });
        if (!result) return { line: idx + 1, purchase, logistics, margin: marginPct, ok: false, error: "fees" };
        return {
          line: idx + 1,
          purchase,
          logistics,
          margin: marginPct,
          ok: true,
          retail: result.retailPrice,
          profit: result.revenue.actualProfit,
        };
      });
    setRows(next);
    track("batch_calculation_start", {
      country: countryCode,
      rows: next.length,
      ok_rows: next.filter((r) => r.ok).length,
    });
  };

  const exportCsv = () => {
    const header = "line,purchase_cny,logistics_cny,margin_pct,retail_local,profit_local,retail_cny\n";
    const body = rows
      .map((r) =>
        [
          r.line,
          r.purchase,
          r.logistics,
          r.margin,
          r.retail?.toFixed(2) ?? "",
          r.profit?.toFixed(2) ?? "",
          r.retail != null ? (r.retail * c.exchangeRateToCNY).toFixed(2) : "",
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `batch-${countryCode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    track("batch_export", { country: countryCode, rows: rows.length });
    track("export_report", { country: countryCode, source: "batch" });
  };

  const okCount = useMemo(() => rows.filter((r) => r.ok).length, [rows]);

  return (
    <SiteShell>
      <PageMeta title={t("batch.title")} description={t("batch.sub")} path={batchPath(lang)} lang={lang} />
      <div className="container py-8 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">{t("batch.title")}</h1>
          <p className="text-muted-foreground mt-1">{t("batch.sub")}</p>
          <p className="text-xs text-muted-foreground mt-2">
            {fill(t("batch.assumptions"), { duty: (getDefaultDutyRate(c) * 100).toFixed(0) })}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("batch.hint")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>{t("form.market")}</Label>
                <Select value={countryCode} onValueChange={setCountryCode}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COUNTRY_LIST.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {marketName(country.code, lang, lang === "zh" ? country.nameCN : country.name)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("form.category")}</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="electronics">{t("form.electronics")}</SelectItem>
                    <SelectItem value="other">{t("form.other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("form.taxMode")}</Label>
                <Select value={taxMode} onValueChange={(v) => setTaxMode(v as TaxMode)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="crossborder">{t("form.crossborder")}</SelectItem>
                    <SelectItem value="local">{t("form.local")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} className="font-mono text-sm" />
            <div className="flex flex-wrap gap-2">
              <Button onClick={run}>{t("batch.run")}</Button>
              <Button variant="outline" disabled={!rows.length} onClick={exportCsv}>
                <Download className="h-4 w-4 mr-1.5" />
                {t("batch.export")}
              </Button>
              {rows.length > 0 && (
                <span className="text-sm text-muted-foreground self-center">
                  {okCount}/{rows.length} OK
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {rows.length > 0 && (
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary/40">
                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-right">¥ {t("batch.colPurchase")}</th>
                  <th className="p-3 text-right">¥ {t("batch.colLogistics")}</th>
                  <th className="p-3 text-right">{t("form.profit")}</th>
                  <th className="p-3 text-right">{t("result.retail")}</th>
                  <th className="p-3 text-right">≈ ¥</th>
                  <th className="p-3 text-right">{t("result.profit")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.line} className="border-b last:border-0">
                    <td className="p-3">{r.line}</td>
                    <td className="p-3 text-right font-mono-num">{r.purchase}</td>
                    <td className="p-3 text-right font-mono-num">{r.logistics}</td>
                    <td className="p-3 text-right font-mono-num">{r.margin}%</td>
                    {r.ok ? (
                      <>
                        <td className="p-3 text-right font-mono-num">{c.currencySymbol}{r.retail!.toFixed(2)}</td>
                        <td className="p-3 text-right font-mono-num">{(r.retail! * c.exchangeRateToCNY).toFixed(2)}</td>
                        <td className="p-3 text-right font-mono-num">{c.currencySymbol}{r.profit!.toFixed(2)}</td>
                      </>
                    ) : (
                      <td colSpan={3} className="p-3 text-right text-destructive">{t("result.impossible")}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </SiteShell>
  );
}

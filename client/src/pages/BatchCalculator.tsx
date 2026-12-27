import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toSafeNumber } from "@/hooks/useCalculatorState";
import { useMarkets } from "@/hooks/useMarkets";
import { track } from "@/lib/analytics";
import { marketName } from "@/lib/countryCopy";
import { useI18n } from "@/lib/i18n";
import { apiBatch } from "@/lib/pricingApi";
import type { Category, TaxMode } from "@/lib/pricingTypes";
import { fill } from "@/lib/resultFeedback";
import { batchPath } from "@/lib/routes";
import { AlertCircle, Download } from "lucide-react";
import { useMemo, useState } from "react";

/** 服务端 /api/batch 的单次上限，前端提前拦截并给出清晰提示 */
const MAX_BATCH_ITEMS = 200;

type BatchRow = {
  line: number;
  purchase: number;
  logistics: number;
  margin: number;
  retail?: number;
  profit?: number;
  ok: boolean;
  error?: "invalid" | "fees";
};

export default function BatchCalculator() {
  const { lang, t } = useI18n();
  const { markets, byCode } = useMarkets();
  const [countryCode, setCountryCode] = useState("TH");
  const [category, setCategory] = useState<Category>("other");
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [isBXP, setIsBXP] = useState(true);
  const [returnRate, setReturnRate] = useState(0.05);
  const [creatorCommissionRate, setCreatorCommissionRate] = useState(0);
  const [adSpendRate, setAdSpendRate] = useState(0);
  const [text, setText] = useState("20, 5.5, 30\n25, 6, 35\n18, 5, 25");
  const [rows, setRows] = useState<BatchRow[]>([]);
  const [runError, setRunError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const c = byCode(countryCode);

  const run = async () => {
    if (!c) return;
    setRunError(null);
    const parsed = text
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split(/[,，\t ]+/).map((x) => Number(x));
        const purchase = parts[0];
        const logistics = parts[1] ?? 0;
        const marginPct = parts[2] ?? 30;
        if (![purchase, logistics, marginPct].every((n) => Number.isFinite(n) && n >= 0)) {
          return { line: idx + 1, purchase: 0, logistics: 0, margin: 0, ok: false as const, error: "invalid" as const };
        }
        return { line: idx + 1, purchase, logistics, margin: marginPct, ok: true as const };
      });

    const valid = parsed.filter((r) => r.ok);
    // 超过单次 200 行上限时直接提示分批，避免后端返回 400 后误显示每行都「费率过高」
    if (valid.length > MAX_BATCH_ITEMS) {
      setRunError(fill(t("batch.errorTooMany"), { count: String(valid.length) }));
      return;
    }

    setRunning(true);
    const items = valid.map((r) => ({
      id: r.line,
      countryCode,
      purchaseCostCNY: r.purchase,
      logisticsCostCNY: r.logistics,
      category,
      targetProfitRate: r.margin / 100,
      platformSubsidy: 0,
      sellerDiscount: 0,
      isBXP: c.hasBXP ? isBXP : false,
      applyFixedFeeWaiver: false,
      taxMode,
      returnRate,
      creatorCommissionRate,
      adSpendRate,
    }));

    try {
      const results = items.length ? await apiBatch(items) : [];
      const next: BatchRow[] = parsed.map((r) => {
        if (!r.ok) {
          return { line: r.line, purchase: r.purchase, logistics: r.logistics, margin: r.margin, ok: false, error: "invalid" };
        }
        const hit = results.find((x) => Number(x.id) === r.line);
        if (!hit?.ok || !hit.result) {
          return { line: r.line, purchase: r.purchase, logistics: r.logistics, margin: r.margin, ok: false, error: "fees" };
        }
        return {
          line: r.line,
          purchase: r.purchase,
          logistics: r.logistics,
          margin: r.margin,
          ok: true,
          retail: hit.result.retailPrice,
          profit: hit.result.returnLoss.adjustedProfit,
        };
      });
      setRows(next);
      track("batch_calculation_start", {
        country: countryCode,
        rows: next.length,
        ok_rows: next.filter((r) => r.ok).length,
      });
    } catch {
      setRunError(t("batch.errorRequest"));
    } finally {
      setRunning(false);
    }
  };

  const exportCsv = () => {
    if (!c) return;
    const header = "line,purchase_cny,logistics_cny,margin_pct,retail_local,adjusted_profit_local,retail_cny\n";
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
          {c && (
            <p className="text-xs text-muted-foreground mt-2">
              {fill(t("batch.assumptions"), { duty: (c.defaultDutyRate * 100).toFixed(0) })}
            </p>
          )}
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
                    {markets.map((country) => (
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
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>{t("form.return")}</Label>
                <Input
                  type="number"
                  min={0}
                  max={99}
                  step={0.5}
                  value={Math.round(returnRate * 10000) / 100}
                  onChange={(e) => setReturnRate(Math.min(toSafeNumber(e.target.value) / 100, 0.99))}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("form.creator")}</Label>
                <Input
                  type="number"
                  min={0}
                  step={0.5}
                  value={Math.round(creatorCommissionRate * 10000) / 100}
                  onChange={(e) => setCreatorCommissionRate(toSafeNumber(e.target.value) / 100)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("form.ads")}</Label>
                <Input
                  type="number"
                  min={0}
                  step={0.5}
                  value={Math.round(adSpendRate * 10000) / 100}
                  onChange={(e) => setAdSpendRate(toSafeNumber(e.target.value) / 100)}
                />
              </div>
            </div>
            {c?.hasBXP && (
              <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/40 p-3">
                <div>
                  <p className="text-sm font-medium">{t("form.bxp")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t("form.bxpHint")}</p>
                </div>
                <Switch checked={isBXP} onCheckedChange={setIsBXP} />
              </div>
            )}
            <Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} className="font-mono text-sm" />
            {runError && (
              <div className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{runError}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={run} disabled={running || !c}>
                {running ? t("common.loading") : t("batch.run")}
              </Button>
              <Button variant="outline" disabled={!rows.length || !c} onClick={exportCsv}>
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

        {rows.length > 0 && c && (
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
                  <th className="p-3 text-right">{t("result.adjusted")}</th>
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
                        <td className="p-3 text-right font-mono-num">
                          {c.currencySymbol}
                          {r.retail!.toFixed(2)}
                        </td>
                        <td className="p-3 text-right font-mono-num">{(r.retail! * c.exchangeRateToCNY).toFixed(2)}</td>
                        <td className="p-3 text-right font-mono-num">
                          {c.currencySymbol}
                          {r.profit!.toFixed(2)}
                        </td>
                      </>
                    ) : (
                      <td colSpan={3} className="p-3 text-right text-destructive">
                        {r.error === "invalid" ? t("batch.invalidRow") : t("result.impossible")}
                      </td>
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

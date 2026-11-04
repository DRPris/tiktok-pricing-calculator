import { CalculatorInputs, CalculatorResults } from "@/components/calculator/CalculatorPanels";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageMeta } from "@/components/seo/PageMeta";
import { useCalculatorState } from "@/hooks/useCalculatorState";
import { COUNTRIES } from "@/lib/countryConfig";
import { commissionRangeNote, marketName } from "@/lib/countryCopy";
import { useI18n } from "@/lib/i18n";
import { fill } from "@/lib/resultFeedback";
import { marketPath } from "@/lib/routes";

export default function CountryCalculator({ countryCode }: { countryCode: string }) {
  const { lang, t } = useI18n();
  const state = useCalculatorState(countryCode);
  const c = COUNTRIES[countryCode];
  const path = marketPath(lang, countryCode);
  const name = marketName(countryCode, lang, lang === "zh" ? c.nameCN : c.name);
  const title = fill(t("country.pricingTitle"), { market: name });

  return (
    <SiteShell showPrint>
      <PageMeta
        title={title}
        description={`${title} · ${t("landing.sub")}`}
        path={path}
        lang={lang}
      />
      <div className="container py-8">
        <div className="mb-6 animate-fade-up">
          <h1 className="font-display text-3xl font-semibold">{title}</h1>
          <p className="text-muted-foreground mt-1">{commissionRangeNote(countryCode, lang, c.commission.rangeNote)}</p>
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <CalculatorInputs state={state} lockCountry />
          <CalculatorResults state={state} />
        </div>
      </div>
    </SiteShell>
  );
}

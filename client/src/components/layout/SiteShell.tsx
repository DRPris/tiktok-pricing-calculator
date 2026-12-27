/**
 * 全站外壳：顶栏导航 + 七语切换 + 页脚
 */
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { track } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n";
import { marketName } from "@/lib/countryCopy";
import {
  batchPath,
  blogIndexPath,
  LANGS,
  LANG_META,
  marketPath,
  multiPath,
  reversePath,
  roiPath,
  seaPath,
  swapLang,
  type Lang,
} from "@/lib/routes";
import { MARKET_SLUGS, SLUG_TO_CODE } from "@/lib/siteMap";
import { Calculator, Globe2, Menu, Printer, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [loc] = useLocation();
  const active = loc === href || (href !== seaPath(href.split("/")[1] as Lang) && loc.startsWith(href));
  const home = href.match(/^\/(zh|en|th|vi|fil|ms|id)$/);
  const isActive = home ? loc === href || loc === `${href}/sea-calculator` : active;
  return (
    <Link
      href={href}
      className={`text-sm px-2.5 py-1.5 rounded-md transition-colors ${
        isActive ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-secondary"
      }`}
    >
      {children}
    </Link>
  );
}

export function SiteShell({ children, showPrint = false }: { children: React.ReactNode; showPrint?: boolean }) {
  const { lang, t } = useI18n();
  const [loc, setLoc] = useLocation();
  const [open, setOpen] = useState(false);

  const toolLinks = [
    { href: seaPath(lang), label: t("nav.home") },
    { href: multiPath(lang), label: t("nav.multi") },
    { href: reversePath(lang), label: t("nav.reverse") },
    { href: roiPath(lang), label: t("nav.roi") },
    { href: batchPath(lang), label: t("nav.batch") },
    { href: blogIndexPath(lang), label: t("nav.blog") },
  ];

  return (
    <div className="min-h-screen site-atmosphere">
      <header className="no-print sticky top-0 z-50 border-b border-border/70 bg-[#f7faf8]/85 backdrop-blur-md">
        <div className="container flex items-center justify-between gap-3 py-3">
          <Link href={seaPath(lang)} className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <Calculator className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-semibold text-base leading-tight truncate">{t("brand")}</div>
              <div className="text-[11px] text-muted-foreground truncate">{t("tagline")}</div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {toolLinks.map((l) => (
              <NavLink key={l.href} href={l.href}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Select
              value={lang}
              onValueChange={(v) => {
                const next = v as Lang;
                track("language_switched", { from: lang, to: next });
                track("switch_language", { from: lang, to: next });
                setLoc(swapLang(loc, next));
              }}
            >
              <SelectTrigger className="w-[140px] h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGS.map((l) => (
                  <SelectItem key={l} value={l}>
                    {LANG_META[l].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {showPrint && (
              <Button
                variant="outline"
                size="sm"
                className="hidden md:inline-flex"
                onClick={() => {
                  track("export_report", { page: loc });
                  track("export_report_clicked", { page: loc });
                  window.print();
                }}
              >
                <Printer className="h-4 w-4 mr-1.5" />
                {t("common.print")}
              </Button>
            )}
            <Button variant="outline" size="icon" className="lg:hidden" onClick={() => setOpen((v) => !v)}>
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-border bg-card px-4 py-3 space-y-3">
            <div className="flex flex-wrap gap-2">
              {toolLinks.map((l) => (
                <NavLink key={l.href} href={l.href}>
                  {l.label}
                </NavLink>
              ))}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                <Globe2 className="h-3.5 w-3.5" />
                {t("nav.markets")}
              </p>
              <div className="flex flex-wrap gap-2">
                {MARKET_SLUGS.map((slug) => {
                  const code = SLUG_TO_CODE[slug];
                  return (
                    <NavLink key={code} href={marketPath(lang, code)}>
                      {marketName(code, lang)}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      <main>{children}</main>

      <footer className="no-print border-t border-border mt-16 py-8 bg-card/60">
        <div className="container grid gap-6 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="font-display font-semibold text-lg">{t("brand")}</p>
            <p className="text-sm text-muted-foreground mt-1">{t("footer.source")}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {toolLinks.map((l) => (
              <Link key={l.href} href={l.href} className="text-foreground/80 hover:text-primary">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

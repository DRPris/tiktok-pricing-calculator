/**
 * 多语言切换（zh / en / th / vi / fil / ms / id）
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { messages, type MsgKey } from "./messages";
import { isLang, LANG_META, type Lang } from "./siteMap";

export type { Lang } from "./siteMap";
export type { MsgKey } from "./messages";

const STORAGE_KEY = "tts_calc_lang";

type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MsgKey) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

export function detectLang(pathname: string): Lang {
  const first = pathname.split("/").filter(Boolean)[0];
  if (first && isLang(first)) return first;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && isLang(saved)) return saved;
  } catch {
    /* SSR / prerender 无 localStorage */
  }
  return "zh";
}

function translate(lang: Lang, key: MsgKey): string {
  const row = messages[key] as Record<Lang, string>;
  return row[lang] || row.en || row.zh || key;
}

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [current, setCurrent] = useState<Lang>(lang);

  useEffect(() => {
    setCurrent(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = LANG_META[lang].htmlLang;
  }, [lang]);

  const value = useMemo<I18nValue>(
    () => ({
      lang: current,
      setLang: (next) => {
        setCurrent(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          /* ignore */
        }
      },
      t: (key) => translate(current, key),
    }),
    [current]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

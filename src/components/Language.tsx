"use client";
import { createContext, useContext, useEffect, useState } from "react";
import {
  LOCALE_CODES, COUNTRY_LOCALE, isRTL, matchLocale, nativeName, translate,
} from "@/lib/i18n";

/**
 * Global language system (Talha 26 Dec: "Sari languages ho... World wide").
 * Detection order: manual choice (localStorage gv-locale, migrates gv-lang)
 * -> browser languages (Accept-Language) -> visitor country cookie
 * (gv-country, set from Cloudflare cf-ipcountry) -> English.
 * Manual choice persists and always overrides detection.
 * RTL locales (ar/ur/fa/ps) flip document dir; content records stay in
 * source language with a visible note.
 */
type Ctx = { lang: string; setLang: (l: string) => void; t: (k: string) => string; dir: "ltr" | "rtl" };
const LangCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => translate("en", k), dir: "ltr" });
export const useLang = () => useContext(LangCtx);

function detect(): string {
  try {
    const manual = localStorage.getItem("gv-locale") ?? localStorage.getItem("gv-lang");
    if (manual && LOCALE_CODES.includes(manual)) return manual;
    for (const tag of navigator.languages ?? [navigator.language]) {
      const m = matchLocale(tag);
      if (m) return m;
    }
    const country = document.cookie.match(/(?:^|;\s*)gv-country=([A-Za-z]{2})/)?.[1]?.toUpperCase();
    if (country && COUNTRY_LOCALE[country]) return COUNTRY_LOCALE[country];
  } catch { /* private mode etc. — fall through */ }
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState("en");
  useEffect(() => { setLangState(detect()); }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL(lang) ? "rtl" : "ltr";
  }, [lang]);
  const setLang = (l: string) => {
    setLangState(l);
    try { localStorage.setItem("gv-locale", l); localStorage.setItem("gv-lang", l); } catch { /* ignore */ }
  };
  const t = (k: string) => translate(lang, k);
  return (
    <LangCtx.Provider value={{ lang, setLang, t, dir: isRTL(lang) ? "rtl" : "ltr" }}>
      {children}
    </LangCtx.Provider>
  );
}

/** Header/footer language selector — native names, compact select. */
export function LanguageToggle({ full = false }: { full?: boolean }) {
  const { lang, setLang, t } = useLang();
  return (
    <label className="flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink">
      <span aria-hidden>🌐</span>
      <span className="sr-only">{t("language")}</span>
      <select
        aria-label={t("language")}
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className={`min-h-[44px] rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-medium text-ink ${full ? "w-full" : "max-w-[9.5rem]"}`}
      >
        {LOCALE_CODES.map((c) => (
          <option key={c} value={c}>{nativeName(c)}</option>
        ))}
      </select>
    </label>
  );
}

/** Honest content-language note when UI language differs from record language. */
export function ContentLanguageNote() {
  const { lang, t } = useLang();
  if (lang === "en") return null;
  return (
    <p className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-slate-700">
      {t("detailsInEnglish")}.{" "}
      <a
        className="font-semibold text-global-blue underline"
        href={`https://translate.google.com/?sl=en&tl=${encodeURIComponent(lang)}&op=translate`}
        target="_blank" rel="noopener noreferrer"
      >
        Translate assist ↗
      </a>
    </p>
  );
}

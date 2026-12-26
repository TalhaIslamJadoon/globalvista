// Global i18n registry — 33 locales, editable JSON string tables in
// src/locales/<code>.json (native review welcome). Missing keys fall back
// to English, never raw keys. UI chrome is translated; opportunity records
// stay in source language with a visible note (see ContentLanguageNote).
import en from "@/locales/en.json";
import ur from "@/locales/ur.json";
import hi from "@/locales/hi.json";
import ar from "@/locales/ar.json";
import bn from "@/locales/bn.json";
import es from "@/locales/es.json";
import fr from "@/locales/fr.json";
import pt from "@/locales/pt.json";
import de from "@/locales/de.json";
import tr from "@/locales/tr.json";
import id from "@/locales/id.json";
import ms from "@/locales/ms.json";
import zhCN from "@/locales/zh-CN.json";
import ru from "@/locales/ru.json";
import fa from "@/locales/fa.json";
import ps from "@/locales/ps.json";
import pa from "@/locales/pa.json";
import ta from "@/locales/ta.json";
import te from "@/locales/te.json";
import vi from "@/locales/vi.json";
import th from "@/locales/th.json";
import ko from "@/locales/ko.json";
import ja from "@/locales/ja.json";
import it from "@/locales/it.json";
import nl from "@/locales/nl.json";
import pl from "@/locales/pl.json";
import uk from "@/locales/uk.json";
import sw from "@/locales/sw.json";
import ha from "@/locales/ha.json";
import am from "@/locales/am.json";
import ne from "@/locales/ne.json";
import si from "@/locales/si.json";
import fil from "@/locales/fil.json";

export type LocaleTable = Record<string, string> & {
  _meta: { code: string; nativeName: string; dir: "ltr" | "rtl"; note: string };
};

export const LOCALES = {
  en, ur, hi, ar, bn, es, fr, pt, de, tr, id, ms, "zh-CN": zhCN, ru, fa,
  ps, pa, ta, te, vi, th, ko, ja, it, nl, pl, uk, sw, ha, am, ne, si, fil,
} as unknown as Record<string, LocaleTable>;

export const LOCALE_CODES = Object.keys(LOCALES);
export const RTL_LOCALES = LOCALE_CODES.filter((c) => LOCALES[c]._meta.dir === "rtl");
export const isRTL = (code: string) => RTL_LOCALES.includes(code);
export const nativeName = (code: string) => LOCALES[code]?._meta.nativeName ?? code;

/** Translate a UI key; falls back to English, then to the key's human form. */
export function translate(code: string, key: string): string {
  return LOCALES[code]?.[key] ?? LOCALES.en[key] ?? key;
}

/** Translation completeness per locale (admin report). */
export function completeness(code: string): number {
  const keys = Object.keys(LOCALES.en).filter((k) => k !== "_meta");
  const have = keys.filter((k) => typeof LOCALES[code]?.[k] === "string" && LOCALES[code][k] !== "").length;
  return Math.round((have / keys.length) * 100);
}

/** Match a BCP-47 tag (browser Accept-Language) to a shipped locale. */
export function matchLocale(tag: string): string | null {
  const t = tag.toLowerCase();
  if (t.startsWith("zh")) return "zh-CN";
  if (t.startsWith("tl") || t.startsWith("fil")) return "fil";
  const base = t.split("-")[0];
  return LOCALES[base] ? base : null;
}

/** Visitor country (Cloudflare cf-ipcountry cookie) -> likely locale. */
export const COUNTRY_LOCALE: Record<string, string> = {
  PK: "ur", IN: "hi", BD: "bn", NP: "ne", LK: "si", AE: "ar", SA: "ar",
  QA: "ar", KW: "ar", OM: "ar", EG: "ar", IQ: "ar", JO: "ar", MA: "ar",
  DZ: "ar", TN: "ar", YE: "ar", SY: "ar", LB: "ar", PS: "ar", LY: "ar",
  SD: "ar", IR: "fa", AF: "ps", TR: "tr", ID: "id", MY: "ms", CN: "zh-CN",
  TW: "zh-CN", HK: "zh-CN", SG: "zh-CN", RU: "ru", BY: "ru", KZ: "ru",
  KG: "ru", TJ: "ru", UA: "uk", ES: "es", MX: "es", AR: "es", CO: "es",
  CL: "es", PE: "es", VE: "es", FR: "fr", BE: "fr", CA: "en", PT: "pt",
  BR: "pt", AO: "pt", MZ: "pt", DE: "de", AT: "de", CH: "de", IT: "it",
  NL: "nl", PL: "pl", VN: "vi", TH: "th", KR: "ko", JP: "ja", KE: "sw",
  TZ: "sw", UG: "sw", NG: "ha", NE: "ha", ET: "am", PH: "fil",
  GB: "en", US: "en", AU: "en", NZ: "en", IE: "en", ZA: "en", GH: "en",
};

/** Locale-aware date/number formatting via Intl. */
export function formatDate(code: string, iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(code, { day: "numeric", month: "short", year: "numeric" }).format(d);
  } catch { return d.toISOString().slice(0, 10); }
}
export function formatNumber(code: string, n: number): string {
  try { return new Intl.NumberFormat(code).format(n); } catch { return String(n); }
}

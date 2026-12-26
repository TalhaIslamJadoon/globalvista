/**
 * Visitor-currency localisation.
 * Official amounts always display first in their original currency; the
 * converted figure is an estimate labelled "≈ approx." with the rate date.
 * Rates: open.er-api.com (free, no key), cached 24h client-side; bundled
 * approximate fallback below (rough Dec 2026) if the fetch fails.
 */

export const COUNTRY_CURRENCY: Record<string, string> = {
  PK: "PKR", IN: "INR", BD: "BDT", NP: "NPR", LK: "LKR",
  AE: "AED", SA: "SAR", QA: "QAR", KW: "KWD", OM: "OMR", BH: "BHD",
  GB: "GBP", US: "USD", CA: "CAD", AU: "AUD", NZ: "NZD",
  TR: "TRY", MY: "MYR", ID: "IDR", PH: "PHP", NG: "NGN", KE: "KES", EG: "EGP",
  IT: "EUR", DE: "EUR", MT: "EUR", CY: "EUR", IE: "EUR", NL: "EUR", ES: "EUR",
  PT: "EUR", FR: "EUR", BE: "EUR", AT: "EUR", FI: "EUR", GR: "EUR", LU: "EUR",
  HU: "HUF", SE: "SEK", KR: "KRW", JP: "JPY", CN: "CNY", CH: "CHF", PL: "PLN",
  AF: "AFN", IR: "IRR", IQ: "IQD", ZA: "ZAR", GH: "GHS", MM: "MMK", VN: "VND",
};

export const SUPPORTED_CURRENCIES = [
  "PKR", "INR", "BDT", "NPR", "LKR", "AED", "SAR", "QAR", "KWD", "OMR",
  "GBP", "USD", "EUR", "CAD", "AUD", "NZD", "TRY", "MYR", "IDR", "PHP",
  "NGN", "KES", "EGP", "HUF", "SEK", "KRW", "JPY", "CNY", "CHF", "PLN",
];

/** Bundled fallback: units per 1 USD, rough December 2026 approximations. */
export const FALLBACK_RATES_DATE = "2026-12-26 (bundled approx.)";
export const FALLBACK_RATES_PER_USD: Record<string, number> = {
  USD: 1, PKR: 277, INR: 89, BDT: 122, NPR: 142, LKR: 300,
  AED: 3.67, SAR: 3.75, QAR: 3.64, KWD: 0.31, OMR: 0.38, BHD: 0.38,
  GBP: 0.75, EUR: 0.91, CAD: 1.42, AUD: 1.54, NZD: 1.73,
  TRY: 42, MYR: 4.1, IDR: 16600, PHP: 58, NGN: 1450, KES: 129, EGP: 48,
  HUF: 330, SEK: 10.4, KRW: 1460, JPY: 155, CNY: 7.2, CHF: 0.88, PLN: 3.9,
  AFN: 66, IRR: 42000, IQD: 1310, ZAR: 17.5, GHS: 12, MMK: 2100, VND: 26300,
};

const LOCALES: Record<string, string> = {
  PKR: "en-PK", INR: "en-IN", BDT: "en-IN", NPR: "en-IN", LKR: "en-IN",
  GBP: "en-GB", EUR: "en-IE", USD: "en-US", AED: "en-AE", SAR: "en-SA",
};

export function formatAmount(amount: number, currency: string): string {
  const locale = LOCALES[currency] ?? "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency", currency,
      maximumFractionDigits: amount >= 1000 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString(locale)}`;
  }
}

/** Convert using a per-USD rates table. Returns null if a rate is unknown. */
export function convert(amount: number, from: string, to: string, ratesPerUsd: Record<string, number>): number | null {
  if (from === to) return amount;
  const fromRate = ratesPerUsd[from];
  const toRate = ratesPerUsd[to];
  if (!fromRate || !toRate) return null;
  return (amount / fromRate) * toRate;
}

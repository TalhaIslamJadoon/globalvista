"use client";
import { createContext, useContext, useEffect, useState } from "react";
import {
  COUNTRY_CURRENCY, FALLBACK_RATES_DATE, FALLBACK_RATES_PER_USD,
  SUPPORTED_CURRENCIES, convert, formatAmount,
} from "@/lib/currency";

interface CurrencyState {
  currency: string;
  setCurrency: (c: string) => void;
  rates: Record<string, number>;
  rateDate: string;
  formatMoney: (amount: number, fromCurrency: string) => string;
}

const Ctx = createContext<CurrencyState>({
  currency: "PKR", setCurrency: () => {}, rates: FALLBACK_RATES_PER_USD,
  rateDate: FALLBACK_RATES_DATE, formatMoney: (a, c) => formatAmount(a, c),
});

const RATES_CACHE_KEY = "gv-rates-v1";
const DAY = 24 * 60 * 60 * 1000;

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState("PKR");
  const [rates, setRates] = useState(FALLBACK_RATES_PER_USD);
  const [rateDate, setRateDate] = useState(FALLBACK_RATES_DATE);

  useEffect(() => {
    // 1) Manual override wins.
    const saved = localStorage.getItem("gv-currency");
    if (saved && SUPPORTED_CURRENCIES.includes(saved)) {
      setCurrencyState(saved);
    } else {
      // 2) Cloudflare cf-ipcountry, forwarded as a cookie by middleware.
      const cookie = document.cookie.match(/(?:^|;\s*)gv-country=([A-Z]{2})/)?.[1];
      if (cookie && COUNTRY_CURRENCY[cookie]) {
        setCurrencyState(COUNTRY_CURRENCY[cookie]);
      } else {
        // 3) Client IP-geolocation fallback — never blocks rendering.
        fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(3500) })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const code = d?.country_code as string | undefined;
            if (code && COUNTRY_CURRENCY[code] && !localStorage.getItem("gv-currency"))
              setCurrencyState(COUNTRY_CURRENCY[code]);
          })
          .catch(() => { /* graceful failure: PKR default stays */ });
      }
    }

    // Exchange rates: 24h cache, free no-key API, bundled fallback.
    try {
      const cached = JSON.parse(localStorage.getItem(RATES_CACHE_KEY) ?? "null");
      if (cached && Date.now() - cached.at < DAY && cached.rates) {
        setRates(cached.rates); setRateDate(cached.date);
        return;
      }
    } catch { /* ignore */ }
    fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(5000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.rates && typeof d.rates === "object") {
          const date = (d.time_last_update_utc as string | undefined)?.slice(5, 16) ?? new Date().toISOString().slice(0, 10);
          setRates(d.rates); setRateDate(date);
          localStorage.setItem(RATES_CACHE_KEY, JSON.stringify({ at: Date.now(), rates: d.rates, date }));
        }
      })
      .catch(() => { /* bundled approximate rates remain, clearly dated */ });
  }, []);

  const setCurrency = (c: string) => {
    setCurrencyState(c);
    localStorage.setItem("gv-currency", c);
  };

  const formatMoney = (amount: number, fromCurrency: string) => {
    const official = formatAmount(amount, fromCurrency);
    if (fromCurrency === currency) return official;
    const converted = convert(amount, fromCurrency, currency, rates);
    if (converted === null) return official;
    return `${official} (≈ ${formatAmount(converted, currency)} approx.)`;
  };

  return (
    <Ctx.Provider value={{ currency, setCurrency, rates, rateDate, formatMoney }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCurrency = () => useContext(Ctx);

/** The one reusable money display: official amount first, localised approx. second. */
export function Money({ amount, currency: from, per }: { amount: number; currency: string; per?: string }) {
  const { formatMoney, rateDate, currency } = useCurrency();
  return (
    <span>
      <strong>{formatMoney(amount, from)}{per ? `/${per}` : ""}</strong>
      {from !== currency && (
        <span className="block text-xs font-normal text-muted">Conversion approx. · rate as of {rateDate}</span>
      )}
    </span>
  );
}

export function CurrencySelector({ dark = false }: { dark?: boolean }) {
  const { currency, setCurrency } = useCurrency();
  return (
    <label className="flex items-center gap-1.5">
      Currency
      <select aria-label="Display currency" value={currency} onChange={(e) => setCurrency(e.target.value)}
        className={dark
          ? "min-h-[44px] rounded-md border border-white/20 bg-transparent px-2 py-1 text-slate-200 [&>option]:text-ink"
          : "min-h-[44px] rounded-lg border border-line bg-white px-2 py-1 text-sm font-semibold text-ink"}>
        {SUPPORTED_CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
  );
}

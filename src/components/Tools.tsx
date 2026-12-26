"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { emptyProfile, readAccount, readSession, type UserProfile } from "@/lib/account";
import { countries } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { universities } from "@/lib/data/universities";
import { evaluateScholarship, readCheckerAnswers } from "@/lib/matching";
import { MatchExplanation } from "./Matches";
import { SaveButton } from "./SaveButton";
import { Money, useCurrency } from "./Currency";
import { VerifiedLine } from "./ui";

/** Public matching quiz — reads the saved profile when present. */
export function MatchQuiz() {
  const { currency } = useCurrency();
  const [nationality, setNationality] = useState("");
  const [level, setLevel] = useState("");
  const [subject, setSubject] = useState("");
  const [region, setRegion] = useState("");
  const [budget, setBudget] = useState("");
  const [fromProfile, setFromProfile] = useState(false);
  const [ran, setRan] = useState(false);

  useEffect(() => {
    const acc = readSession() ? readAccount() : null;
    if (acc) {
      const p = acc.profile;
      if (p.nationality) setNationality(p.nationality);
      if (p.studyPrefs.levels[0]) setLevel(p.studyPrefs.levels[0]);
      if (p.studyPrefs.subjects) setSubject(p.studyPrefs.subjects);
      if (p.studyPrefs.tuitionMax) setBudget(p.studyPrefs.tuitionMax);
      setFromProfile(true);
    }
  }, []);

  const results = useMemo(() => {
    if (!ran) return [];
    const acc = readSession() ? readAccount() : null;
    const base: UserProfile = acc ? structuredClone(acc.profile) : emptyProfile(currency);
    if (nationality) base.nationality = nationality;
    if (level) base.studyPrefs.levels = [level];
    if (subject) base.studyPrefs.subjects = subject;
    if (budget) { base.studyPrefs.tuitionMax = budget; base.studyPrefs.tuitionCurrency = currency; }
    if (Number(budget) === 0 && budget !== "") base.studyPrefs.fundingNeed = "Fully funded only";
    if (!base.goals.length) base.goals = ["scholarships"];
    const answers = readCheckerAnswers();
    return scholarships
      .map((s) => evaluateScholarship(s, base, answers[s.slug] ?? {}))
      .filter((m) => m.eligibility !== "disqualified")
      .filter((m) => !region || countries.find((c) => c.name === m.scholarship.destination)?.region === region
        || m.scholarship.destination.includes("Multiple"))
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
      .slice(0, 8);
  }, [ran, nationality, level, subject, region, budget, currency]);

  const field = "mb-1 block text-sm font-semibold text-ink";
  return (
    <div>
      {fromProfile && (
        <p className="mb-4 rounded-xl bg-blue-50 p-3 text-sm text-navy-950">
          ℹ️ Pre-filled from your saved profile — adjust anything for this run; your profile is not overwritten.
        </p>
      )}
      <form className="card grid gap-4 p-6 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setRan(true); }}>
        <div>
          <label htmlFor="mq-nat" className={field}>Your nationality</label>
          <input id="mq-nat" value={nationality} onChange={(e) => setNationality(e.target.value)} className="input" placeholder="Pakistan" />
        </div>
        <div>
          <label htmlFor="mq-level" className={field}>Target study level</label>
          <select id="mq-level" value={level} onChange={(e) => setLevel(e.target.value)} className="input">
            <option value="">Any level</option>
            {["Bachelor's", "Master's", "PhD", "Diploma"].map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="mq-subject" className={field}>Subject interest</label>
          <input id="mq-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="input" placeholder="Computer science" />
        </div>
        <div>
          <label htmlFor="mq-region" className={field}>Preferred region</label>
          <select id="mq-region" value={region} onChange={(e) => setRegion(e.target.value)} className="input">
            <option value="">Anywhere</option>
            {["Europe", "Asia", "North America", "Oceania"].map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="mq-budget" className={field}>Yearly tuition budget ({currency}) — 0 = fully funded only</label>
          <input id="mq-budget" type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} className="input" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-primary w-full sm:w-auto">Find my matches</button>
        </div>
      </form>

      {ran && (
        <div className="mt-8 space-y-5" role="status">
          <h2 className="t-h4 text-navy-950">{results.length} scholarships not ruled out by your answers</h2>
          <p className="text-sm text-slate-600">
            Ranked by transparent profile fit. A match is not a guarantee of eligibility, admission or funding —
            the official provider decides. Unknown criteria stay unknown.
          </p>
          {results.length === 0 && (
            <div className="card p-6 text-center">
              <p className="text-slate-600">No active scholarships fit those answers. Broaden the region or level, or browse everything.</p>
              <Link href="/scholarships" className="btn-primary mt-4">Browse all scholarships</Link>
            </div>
          )}
          {results.map((m) => (
            <article key={m.scholarship.slug} className="card p-5">
              <h3 className="t-h5 text-navy-950">
                <Link href={`/scholarships/${m.scholarship.slug}`} className="hover:text-global-blue">{m.scholarship.name}</Link>
              </h3>
              <p className="text-sm text-muted">{m.scholarship.provider} · {m.scholarship.destination} · {m.scholarship.fullyFunded ? "Fully funded" : "Partial funding"}</p>
              <MatchExplanation m={m} />
              <div className="mt-3 flex flex-wrap gap-2">
                <SaveButton kind="scholarship" slug={m.scholarship.slug} title={m.scholarship.name}
                  href={`/scholarships/${m.scholarship.slug}`} provider={m.scholarship.provider}
                  country={m.scholarship.destination} deadline={m.scholarship.deadline} />
                <Link href={`/scholarships/${m.scholarship.slug}#eligibility`} className="btn-secondary !min-h-[44px] px-4 py-2 text-sm">Check eligibility</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/** Country comparison — real seeded counts only. */
export function CompareCountries() {
  const [picked, setPicked] = useState<string[]>(["italy", "germany"]);
  const toggle = (slug: string) =>
    setPicked((prev) => prev.includes(slug) ? prev.filter((x) => x !== slug)
      : prev.length >= 3 ? [...prev.slice(1), slug] : [...prev, slug]);
  const chosen = picked.map((slug) => countries.find((c) => c.slug === slug)!).filter(Boolean);
  const rows: { label: string; value: (c: (typeof countries)[number]) => React.ReactNode }[] = [
    { label: "Region", value: (c) => c.region },
    { label: "Capital", value: (c) => c.capital },
    { label: "Major cities", value: (c) => c.majorCities.join(", ") },
    { label: "Languages", value: (c) => c.languages.join(", ") },
    { label: "Currency", value: (c) => c.currency },
    { label: "Education overview", value: (c) => c.educationOverview },
    { label: "Immigration overview", value: (c) => c.immigrationOverview },
    { label: "Living costs (estimate note)", value: (c) => c.livingCostNote },
    { label: "Universities in GlobalVista", value: (c) => universities.filter((u) => u.countrySlug === c.slug).length },
    { label: "Scholarships in GlobalVista", value: (c) => scholarships.filter((s) => s.destinationSlug === c.slug).length },
    { label: "Official links", value: (c) => (
      <span className="space-y-1">{c.officialLinks.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"
          className="block font-medium text-global-blue hover:underline">{l.label} ↗</a>))}</span>) },
    { label: "Source", value: (c) => <VerifiedLine sourceUrl={c.sourceUrl} sourceLabel={c.sourceLabel} lastVerified={c.lastVerified} /> },
  ];
  return (
    <div>
      <div className="flex flex-wrap gap-2" aria-label="Pick 2 or 3 countries">
        {countries.map((c) => (
          <button key={c.slug} type="button" aria-pressed={picked.includes(c.slug)} onClick={() => toggle(c.slug)}
            className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              picked.includes(c.slug) ? "bg-global-blue text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
            {c.flag} {c.name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">Pick 2–3 countries. Counts are real GlobalVista seed counts — never inflated.</p>
      {chosen.length < 2 ? (
        <div className="card mt-6 p-6 text-center text-slate-600">Pick at least two countries to compare.</div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface">
                <th className="p-4 font-bold text-ink">Compare</th>
                {chosen.map((c) => (
                  <th key={c.slug} className="p-4">
                    <Link href={`/countries/${c.slug}`} className="text-base font-bold text-navy-950 hover:text-global-blue">
                      {c.flag} {c.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-line align-top last:border-0">
                  <th scope="row" className="p-4 font-semibold text-ink">{row.label}</th>
                  {chosen.map((c) => <td key={c.slug} className="p-4 text-slate-700">{row.value(c)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * Honest cost estimator. Only countries with a numeric seeded living-cost
 * range produce numbers; everything else says the data is too thin.
 * Ranges are estimates, shown in official currency + visitor currency.
 */
const LIVING_RANGES: Record<string, { currency: string; low: number; high: number; note: string }> = {
  italy: { currency: "EUR", low: 700, high: 1100, note: "Student living costs vary sharply by city; Milan/Rome cost more than smaller university towns." },
  germany: { currency: "EUR", low: 850, high: 1200, note: "Many public universities charge no tuition; semester contributions and blocked-account proof still apply." },
  hungary: { currency: "HUF", low: 180000, high: 280000, note: "Budapest costs more than other university cities." },
  malta: { currency: "EUR", low: 900, high: 1400, note: "Rent is the main driver on the island." },
  cyprus: { currency: "EUR", low: 700, high: 1100, note: "Nicosia student rents vary by area and sharing." },
  "united-kingdom": { currency: "GBP", low: 1100, high: 1800, note: "London is far above the range top; visa financial requirements are set officially." },
};

export function CostEstimator() {
  const [slug, setSlug] = useState("italy");
  const [level, setLevel] = useState("Master's");
  const [years, setYears] = useState(2);
  const country = countries.find((c) => c.slug === slug);
  const range = LIVING_RANGES[slug];
  const field = "mb-1 block text-sm font-semibold text-ink";
  return (
    <div>
      <form className="card grid gap-4 p-6 sm:grid-cols-3" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="ce-country" className={field}>Destination</label>
          <select id="ce-country" value={slug} onChange={(e) => setSlug(e.target.value)} className="input">
            {countries.map((c) => <option key={c.slug} value={c.slug}>{c.flag} {c.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ce-level" className={field}>Study level</label>
          <select id="ce-level" value={level} onChange={(e) => setLevel(e.target.value)} className="input">
            {["Bachelor's", "Master's", "PhD", "Diploma"].map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ce-years" className={field}>Duration (years)</label>
          <input id="ce-years" type="number" min={1} max={6} value={years}
            onChange={(e) => setYears(Math.max(1, Math.min(6, Number(e.target.value) || 1)))} className="input" />
        </div>
      </form>

      <section className="card mt-6 p-6" aria-label="Estimate result">
        <h2 className="t-h5 text-navy-950">{level} in {country?.name} — {years} year{years > 1 ? "s" : ""}</h2>
        {range ? (
          <div className="mt-4 space-y-3">
            <p className="text-slate-700">
              Estimated living costs: <Money amount={range.low} currency={range.currency} per="month" /> –{" "}
              <Money amount={range.high} currency={range.currency} per="month" />
            </p>
            <p className="text-slate-700">
              Over {years} year{years > 1 ? "s" : ""}: <Money amount={range.low * 12 * years} currency={range.currency} /> –{" "}
              <Money amount={range.high * 12 * years} currency={range.currency} />
            </p>
            <p className="text-sm text-slate-600">{range.note}</p>
            <p className="text-sm text-slate-600">
              Tuition is <strong>not</strong> included: it varies too much by institution and programme to
              estimate honestly here. Check the official university page, and see scholarships for{" "}
              {country?.name} that may cover it.
            </p>
          </div>
        ) : (
          <p className="mt-3 text-slate-700">
            Our verified data for {country?.name} is too thin to give a numeric range without inventing
            figures. Seeded note: {country?.livingCostNote} Use the official links on the{" "}
            <Link href={`/countries/${slug}`} className="font-semibold text-global-blue hover:underline">
              {country?.name} page</Link> for current costs.
          </p>
        )}
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          ⚠ Estimate only — not a quote, not a visa financial requirement, and not a guarantee.
          Converted figures are approximate at the rate date shown.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={`/countries/${slug}`} className="btn-secondary">Country guide</Link>
          <Link href="/scholarships" className="btn-primary">Scholarships that may cover costs</Link>
        </div>
      </section>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { countries, countryBySlug } from "@/lib/data/countries";
import { readLS, writeLS } from "@/lib/platform";

/** Module 06 — preliminary visa assessment. Informational only:
 * no legal advice, no eligibility decision, no guarantee. */
export function VisaAssessment() {
  const [dest, setDest] = useState("italy");
  const [purpose, setPurpose] = useState("Study");
  const [nationality, setNationality] = useState("");
  const [funds, setFunds] = useState("");
  const [family, setFamily] = useState("Alone");
  const [done, setDone] = useState(false);
  const c = countryBySlug(dest);
  const docs: Record<string, string[]> = {
    Study: ["Admission letter / CAS / CoE / Universitaly validation (as applicable)", "Passport valid for the required period", "Proof of tuition + living funds from traceable sources", "Academic transcripts and certificates", "English/language evidence if required", "Health insurance / surcharge where required"],
    Work: ["Signed job offer from an employer authorised to sponsor", "Evidence the role meets salary/skill thresholds", "Recognised qualifications / licence for regulated roles", "Passport and civil documents", "Police/health checks where required"],
    Visitor: ["Passport", "Proof of funds for the trip", "Evidence of ties to home (job, family, property)", "Travel plan and accommodation", "Travel insurance where required"],
    Business: ["Business registration / invitation from host company", "Proof of funds", "Evidence of home business activity", "Travel plan"],
    Family: ["Relationship evidence (marriage/birth certificates, attested)", "Sponsor's status and income evidence", "Maintenance funds as required by the route", "Accommodation evidence"],
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
        <label className="block text-sm font-semibold text-ink">Destination
          <select value={dest} onChange={(e) => setDest(e.target.value)} className="input mt-1">
            {countries.map((x) => <option key={x.slug} value={x.slug}>{x.flag} {x.name}</option>)}
          </select></label>
        <label className="block text-sm font-semibold text-ink">Purpose
          <select value={purpose} onChange={(e) => setPurpose(e.target.value)} className="input mt-1">
            {Object.keys(docs).map((p) => <option key={p}>{p}</option>)}
          </select></label>
        <label className="block text-sm font-semibold text-ink">Your nationality
          <input value={nationality} onChange={(e) => setNationality(e.target.value)} placeholder="e.g. Pakistani" className="input mt-1" /></label>
        <label className="block text-sm font-semibold text-ink">Funds you can show (own currency)
          <input value={funds} onChange={(e) => setFunds(e.target.value)} placeholder="e.g. Rs 25 lakh in bank" className="input mt-1" /></label>
        <label className="block text-sm font-semibold text-ink">Travelling
          <select value={family} onChange={(e) => setFamily(e.target.value)} className="input mt-1">
            <option>Alone</option><option>With spouse</option><option>With spouse and children</option>
          </select></label>
        <button type="submit" className="btn-primary w-full">See preliminary requirements</button>
        <p className="text-[13px] text-muted">Preliminary information only — not legal advice and not an eligibility decision. Only the destination government decides.</p>
      </form>
      <section className="card p-6" aria-live="polite">
        {!done || !c ? (
          <p className="text-slate-700">Answer the questions to see a preliminary {purpose.toLowerCase()} requirements report with official links.</p>
        ) : (
          <>
            <h2 className="t-h4 text-navy-950">{c.flag} {c.name} — {purpose} route (preliminary)</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{c.immigrationOverview}</p>
            <h3 className="mt-4 font-bold text-navy-950">Documents usually required</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
              {docs[purpose].map((d) => <li key={d}>{d}</li>)}
              {family !== "Alone" && <li>Dependant rules for this route — check whether dependants are allowed at all on the official site before planning.</li>}
            </ul>
            {funds && <p className="mt-3 text-slate-700">You said you can show: <strong>{funds}</strong>. Compare this with the official maintenance requirement — we do not publish fee/fund figures that go stale.</p>}
            <p className="mt-3 text-slate-700"><strong>Fee:</strong> check official site (fees change; we never republish stale figures).</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Official authority: {c.sourceLabel} ↗</a>
              <Link href={`/countries/${c.slug}`} className="btn-secondary">Country guide</Link>
              <Link href="/vault" className="btn-secondary">Prepare documents in vault</Link>
            </div>
            <p className="mt-3 text-[13px] text-muted">Source verified {c.lastVerified}. No visa outcome can be guaranteed by GlobalVista or any agent.</p>
          </>
        )}
      </section>
    </div>
  );
}

const RELOCATION = [
  "Confirm visa/permit and entry dates on the official authority site",
  "Book accommodation for at least the first weeks (verified provider, written terms)",
  "Arrange travel and health insurance for the first period",
  "Keep digital + printed copies of passport, visa, admission/offer letters",
  "Plan airport transfer and first-night stay",
  "Get a local SIM/eSIM on arrival; register address if the country requires it",
  "Open a bank account (bring passport, visa, address proof, enrolment/offer letter)",
  "Register with university/employer and local authorities within their deadlines",
  "Learn local transport passes and emergency numbers",
  "Keep your residence permit card safe; note its renewal date in your vault",
];
export function RelocationChecklist() {
  const [done, setDone] = useState<boolean[]>([]);
  useEffect(() => { setDone(readLS("gv-relocation", RELOCATION.map(() => false))); }, []);
  const toggle = (i: number) => {
    const next = RELOCATION.map((_, j) => (j === i ? !done[j] : !!done[j]));
    setDone(next); writeLS("gv-relocation", next);
  };
  const count = done.filter(Boolean).length;
  return (
    <section className="card p-6">
      <h2 className="t-h4 text-navy-950">Relocation checklist <span className="text-sm font-medium text-muted">({count}/{RELOCATION.length} done — saved on this device)</span></h2>
      <ul className="mt-4 space-y-2">
        {RELOCATION.map((item, i) => (
          <li key={item}>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2">
              <input type="checkbox" checked={!!done[i]} onChange={() => toggle(i)} className="h-5 w-5" />
              <span className={done[i] ? "text-muted line-through" : "text-slate-800"}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="btn-secondary mt-4" onClick={() => window.print()}>Print checklist</button>
    </section>
  );
}

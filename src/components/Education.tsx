"use client";
import Link from "next/link";
import { useState } from "react";
import { coverage, institutions, programmes, verificationLabel } from "@/lib/education";
import { countries } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { WHATSAPP } from "@/lib/types";
import { uid } from "@/lib/account";
import { Money } from "./Currency";
import { SaveButton } from "./SaveButton";
import { VerifiedLine } from "./ui";

export function CoverageNote() {
  return (
    <p className="rounded-xl bg-sky-50 p-4 text-sm leading-relaxed text-sky-950" role="note">
      ℹ️ <strong>Coverage in progress.</strong> GlobalVista currently lists {coverage.countries} country
      profiles, {coverage.institutions} institutions ({coverage.campuses} campuses) across{" "}
      {coverage.countriesWithInstitutions} countries, and {coverage.programmes} programmes — each with an
      official source and last-checked date. We do not claim worldwide completeness; “not listed” never
      means “does not exist”.
    </p>
  );
}

export function CompareInstitutions() {
  const [picked, setPicked] = useState<string[]>(institutions.slice(0, 2).map((i) => i.slug));
  const toggle = (slug: string) => setPicked((prev) =>
    prev.includes(slug) ? prev.filter((x) => x !== slug)
    : prev.length >= 4 ? prev : [...prev, slug]);
  const chosen = picked.map((s) => institutions.find((i) => i.slug === s)!).filter(Boolean);
  const rows: { label: string; value: (i: (typeof institutions)[number]) => React.ReactNode }[] = [
    { label: "Category", value: (i) => i.category },
    { label: "Ownership", value: (i) => i.ownership },
    { label: "City / country", value: (i) => `${i.city}, ${i.country}` },
    { label: "Recognition", value: (i) => `${i.recognition.status}${i.recognition.accreditingBody ? ` — ${i.recognition.accreditingBody}` : " (accrediting body not yet evidenced; listing never implies accreditation)"}` },
    { label: "Campuses listed", value: (i) => i.campuses.length },
    { label: "Known programmes", value: (i) => i.knownProgrammes.length ? i.knownProgrammes.join("; ") : "Programmes listed on official site" },
    { label: "Linked scholarships", value: (i) => scholarships.filter((s) => s.destinationSlug === i.countrySlug).length },
    { label: "Verification", value: (i) => `${verificationLabel(i.verificationStatus)} · last checked ${i.lastVerified}` },
    { label: "Official website", value: (i) => <a href={i.website} target="_blank" rel="noopener noreferrer" className="font-medium text-global-blue hover:underline">{i.website} ↗</a> },
  ];
  return (
    <div>
      <div className="flex flex-wrap gap-2" aria-label="Pick up to 4 institutions">
        {institutions.map((i) => (
          <button key={i.slug} type="button" aria-pressed={picked.includes(i.slug)} onClick={() => toggle(i.slug)}
            className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              picked.includes(i.slug) ? "bg-global-blue text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
            {i.name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">Up to 4 institutions{picked.length >= 4 ? " — limit reached, remove one to add another." : "."} Unavailable data is labelled, never guessed. No paid placement affects ordering.</p>
      {chosen.length < 2 ? (
        <div className="card mt-6 p-6 text-center text-slate-600">Pick at least two institutions to compare.</div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="border-b border-line bg-surface"><th className="p-4">Compare</th>
              {chosen.map((i) => <th key={i.slug} className="p-4">
                <Link href={`/universities/${i.slug}`} className="font-bold text-navy-950 hover:text-global-blue">{i.name}</Link></th>)}
            </tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-line align-top last:border-0">
                  <th scope="row" className="p-4 font-semibold text-ink">{row.label}</th>
                  {chosen.map((i) => <td key={i.slug} className="p-4 text-slate-700">{row.value(i)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function CompareProgrammes() {
  const [picked, setPicked] = useState<string[]>(programmes.slice(0, 2).map((p) => p.slug));
  const toggle = (slug: string) => setPicked((prev) =>
    prev.includes(slug) ? prev.filter((x) => x !== slug)
    : prev.length >= 4 ? prev : [...prev, slug]);
  const chosen = picked.map((s) => programmes.find((p) => p.slug === s)!).filter(Boolean);
  const rows: { label: string; value: (p: (typeof programmes)[number]) => React.ReactNode }[] = [
    { label: "Institution", value: (p) => p.institution },
    { label: "Country", value: (p) => p.country },
    { label: "Award level", value: (p) => p.awardLevel },
    { label: "Subject", value: (p) => p.subject },
    { label: "Duration", value: (p) => p.duration },
    { label: "Language", value: (p) => `${p.language} (${p.languageTag})` },
    { label: "Study load", value: (p) => p.studyLoad },
    { label: "Intake model", value: (p) => p.intakeModel },
    { label: "Tuition", value: (p) => {
      const fee = p.offerings[0]?.fees[0];
      return fee && fee.amount !== null
        ? <Money amount={fee.amount} currency={fee.currency} per={fee.billingBasis.replace("per ", "")} />
        : "Tuition not published/confirmed — not free; see official programme page";
    } },
    { label: "Linked scholarship", value: (p) => p.scholarshipSlug
      ? <Link href={`/scholarships/${p.scholarshipSlug}`} className="font-medium text-global-blue hover:underline">View scholarship</Link>
      : "None linked yet" },
    { label: "Verification", value: (p) => `${verificationLabel(p.verificationStatus)} · last checked ${p.lastVerified}` },
    { label: "Official page", value: (p) => <a href={p.officialUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-global-blue hover:underline">Official programme page ↗</a> },
  ];
  return (
    <div>
      <div className="flex flex-wrap gap-2" aria-label="Pick up to 4 programmes">
        {programmes.map((p) => (
          <button key={p.slug} type="button" aria-pressed={picked.includes(p.slug)} onClick={() => toggle(p.slug)}
            className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              picked.includes(p.slug) ? "bg-global-blue text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
            {p.name.length > 42 ? p.name.slice(0, 42) + "…" : p.name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">
        Up to 4 programmes. Fees are compared only when currency and billing basis are comparable, using a
        dated rate snapshot with the original amount first — otherwise original currencies are shown with an
        explanation.
      </p>
      {chosen.length < 2 ? (
        <div className="card mt-6 p-6 text-center text-slate-600">Pick at least two programmes to compare.</div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="border-b border-line bg-surface"><th className="p-4">Compare</th>
              {chosen.map((p) => <th key={p.slug} className="p-4">
                <Link href={`/courses/${p.slug}`} className="font-bold text-navy-950 hover:text-global-blue">{p.name}</Link></th>)}
            </tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-line align-top last:border-0">
                  <th scope="row" className="p-4 font-semibold text-ink">{row.label}</th>
                  {chosen.map((p) => <td key={p.slug} className="p-4 text-slate-700">{row.value(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** PUB-EDU-011 report correction → local review queue + WhatsApp fallback. */
export function ReportCorrection({ presetRecord = "" }: { presetRecord?: string }) {
  const [record, setRecord] = useState(() =>
    presetRecord || (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("record") ?? "" : ""));
  const [field, setField] = useState("");
  const [correction, setCorrection] = useState("");
  const [evidence, setEvidence] = useState("");
  const [note, setNote] = useState("");
  const [ref, setRef] = useState<string | null>(null);
  const [error, setError] = useState("");
  const labelCls = "mb-1 block text-sm font-semibold text-ink";
  const records = [
    ...countries.map((c) => `Country: ${c.name}`),
    ...institutions.map((i) => `Institution: ${i.name}`),
    ...programmes.map((p) => `Programme: ${p.name}`),
    ...scholarships.map((s) => `Scholarship: ${s.name}`),
  ];
  return (
    <form className="card space-y-4 p-6" onSubmit={(e) => {
      e.preventDefault();
      if (!record || !field.trim() || !correction.trim()) { setError("Complete this field to continue."); return; }
      if (evidence && !/^https:\/\//.test(evidence)) { setError("Evidence must be an https:// official link."); return; }
      setError("");
      const id = `GV-CORR-${uid().slice(0, 8).toUpperCase()}`;
      try {
        const queue = JSON.parse(localStorage.getItem("gv-corrections") ?? "[]") as unknown[];
        queue.push({ id, record, field, correction, evidence, note, status: "Awaiting review", at: new Date().toISOString() });
        localStorage.setItem("gv-corrections", JSON.stringify(queue));
      } catch { /* storage unavailable */ }
      setRef(id);
    }}>
      <div>
        <label htmlFor="rc-record" className={labelCls}>Record</label>
        <input id="rc-record" list="rc-records" value={record} onChange={(e) => setRecord(e.target.value)}
          className="input" placeholder="Start typing a country, institution, programme or scholarship" />
        <datalist id="rc-records">{records.map((r) => <option key={r} value={r} />)}</datalist>
      </div>
      <div>
        <label htmlFor="rc-field" className={labelCls}>Field that is wrong</label>
        <input id="rc-field" value={field} onChange={(e) => setField(e.target.value)} className="input"
          placeholder="e.g. deadline, tuition, recognition status" />
      </div>
      <div>
        <label htmlFor="rc-correction" className={labelCls}>Suggested correction</label>
        <textarea id="rc-correction" rows={3} value={correction} onChange={(e) => setCorrection(e.target.value)} className="input" />
      </div>
      <div>
        <label htmlFor="rc-evidence" className={labelCls}>Evidence URL (official source)</label>
        <input id="rc-evidence" type="url" value={evidence} onChange={(e) => setEvidence(e.target.value)}
          className="input" placeholder="https://official-site.example/page" />
      </div>
      <div>
        <label htmlFor="rc-note" className={labelCls}>Explanation (optional)</label>
        <textarea id="rc-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="input" />
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-error">⚠ {error}</p>}
      {ref ? (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          ✓ Thank you — correction <strong>{ref}</strong> is queued for review on this device (preview).
          Disputed claims are suppressed until resolved. To reach a human now, send the reference on{" "}
          <a className="font-semibold underline" target="_blank" rel="noopener noreferrer"
            href={`${WHATSAPP}?text=${encodeURIComponent(`Assalam o Alaikum, GlobalVista correction ${ref}: ${record} — ${field}. ${correction} Evidence: ${evidence}`)}`}>
            WhatsApp</a>.
        </p>
      ) : (
        <button type="submit" className="btn-primary">Submit correction</button>
      )}
    </form>
  );
}

export function InstitutionExtras({ slug }: { slug: string }) {
  const inst = institutions.find((i) => i.slug === slug);
  if (!inst) return null;
  const linked = scholarships.filter((s) => s.destinationSlug === inst.countrySlug);
  const progs = programmes.filter((p) => p.institutionSlug === slug);
  return (
    <div className="mt-8 space-y-6">
      <section className="card p-6" aria-label="Recognition and verification">
        <h2 className="t-h5 text-navy-950">Recognition & verification</h2>
        <p className="mt-2 text-slate-700">
          <strong>{inst.recognition.status}.</strong>{" "}
          {inst.recognition.status === "Recognition not confirmed"
            ? "We have not yet evidenced the accrediting body and scope for this record, so we do not imply accreditation. Confirm recognition with the official regulator in " + inst.country + " before enrolling."
            : `Accrediting body: ${inst.recognition.accreditingBody ?? "—"}.`}
        </p>
        <p className="mt-2 text-sm text-muted">
          {verificationLabel(inst.verificationStatus)} · source priority class {inst.sourcePriorityClass} ·
          last checked {inst.lastVerified} · next review due {inst.nextReviewDue}
        </p>
        <div className="mt-2"><VerifiedLine sourceUrl={inst.sourceUrl} sourceLabel={inst.sourceLabel} lastVerified={inst.lastVerified} /></div>
      </section>
      <section className="card p-6" aria-label="Campuses">
        <h2 className="t-h5 text-navy-950">Campuses</h2>
        <ul className="mt-3 space-y-2">
          {inst.campuses.map((c) => (
            <li key={c.slug} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 last:border-0">
              <span><strong className="text-ink">{c.name}</strong>
                <span className="text-sm text-muted"> · {c.type} · {c.deliveryModes.join(", ")}
                  {c.address ? ` · ${c.address}` : " · exact address not confirmed — no guessed map pin"}</span></span>
              <Link href={`/universities/${slug}/campuses/${c.slug}`} className="text-sm font-semibold text-global-blue hover:underline">Campus detail →</Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-6" aria-label="Programmes and scholarships">
        <h2 className="t-h5 text-navy-950">Study options</h2>
        {progs.length ? (
          <ul className="mt-3 space-y-2">
            {progs.map((p) => (
              <li key={p.slug} className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/courses/${p.slug}`} className="font-medium text-ink hover:text-global-blue">{p.name}</Link>
                <SaveButton kind="course" slug={p.slug} title={p.name} href={`/courses/${p.slug}`} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-600">
            No programme records verified yet for this institution — coverage in progress.
            The official site is the catalogue:{" "}
            <a href={inst.website} target="_blank" rel="noopener noreferrer" className="font-semibold text-global-blue hover:underline">{inst.website} ↗</a>
          </p>
        )}
        {linked.length > 0 && (
          <>
            <h3 className="mt-5 font-bold text-ink">Scholarships for {inst.country}</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {linked.map((s) => (
                <li key={s.slug}><Link href={`/scholarships/${s.slug}`} className="text-global-blue hover:underline">{s.name}</Link>
                  <span className="text-muted"> · {s.fullyFunded ? "Fully funded" : "Partial"}</span></li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/compare-institutions" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm">Compare institutions</Link>
          <Link href={`/report-correction?record=${encodeURIComponent("Institution: " + inst.name)}`}
            className="btn-secondary !min-h-[44px] px-4 py-2 text-sm">Report a correction</Link>
        </div>
      </section>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { employerPortals, JOB_CATEGORIES } from "@/lib/data/programmes";
import { readAccount } from "@/lib/account";
import { Badge, VerifiedLine } from "./ui";

/** Module 05 — jobs centre. Verified employer/programme portals only;
 * no invented vacancies, salaries or sponsorship claims. */

export function EmployerDirectory() {
  const [q, setQ] = useState(""); const [sector, setSector] = useState("All");
  const sectors = ["All", ...new Set(employerPortals.map((e) => e.sector))];
  const rows = employerPortals.filter((e) =>
    (sector === "All" || e.sector === sector) &&
    (e.name + e.scope + e.note).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <input aria-label="Search employers" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search employer portals…" className="input max-w-sm" />
        <select aria-label="Sector" value={sector} onChange={(e) => setSector(e.target.value)} className="input max-w-[220px]">
          {sectors.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <p className="mt-3 text-sm text-muted">{rows.length} verified employer portal{rows.length === 1 ? "" : "s"} — coverage in progress. Individual verified vacancies publish here as employers are verified; until then apply through these official portals.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rows.map((e) => (
          <article key={e.slug} className="card flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-navy-950">{e.name}</h3><Badge variant="verified">Verified portal</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">{e.sector} • {e.scope}</p>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-700">{e.note}</p>
            <p className="mt-2 rounded-lg bg-surface px-3 py-2 text-[13px] text-slate-700">
              <strong>Sponsorship:</strong> {e.sponsorshipNote}
            </p>
            <a href={e.careersUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4">Official careers portal ↗</a>
            <div className="mt-3"><VerifiedLine sourceUrl={e.sourceUrl} sourceLabel={e.sourceLabel} lastVerified={e.lastVerified} /></div>
          </article>
        ))}
      </div>
      {rows.length === 0 && <p className="mt-6 rounded-xl border border-line bg-white p-5 text-slate-700">No verified portal matches. <button type="button" className="font-semibold text-global-blue underline" onClick={() => { setQ(""); setSector("All"); }}>Clear filters</button> or browse all.</p>}
    </div>
  );
}

/** Career matching from profile skills — honest gaps, no hiring prediction. */
export function CareerMatch() {
  const [skills, setSkills] = useState<string[]>([]);
  useEffect(() => {
    const acc = readAccount();
    setSkills(acc?.profile.skills ?? []);
  }, []);
  const suggestions = useMemo(() => JOB_CATEGORIES.filter((c) =>
    skills.some((s) => c.toLowerCase().includes(s.toLowerCase().split(" ")[0]) && s.length > 2)), [skills]);
  return (
    <section className="card p-6">
      <h2 className="t-h4 text-navy-950">Career matching from your profile</h2>
      {skills.length === 0 ? (
        <p className="mt-2 text-slate-700">Add skills to your <Link href="/profile" className="font-semibold text-global-blue underline">profile</Link> and we will suggest job categories and verified portals that fit. Matching is advisory — never a hiring prediction.</p>
      ) : (
        <>
          <p className="mt-2 text-slate-700">Your skills: {skills.join(", ")}.</p>
          <p className="mt-2 text-slate-700">{suggestions.length
            ? <>Categories that may fit: <strong>{suggestions.join(", ")}</strong>. Check each vacancy's stated requirements and work-authorisation conditions on the official portal — gaps in licences or experience are yours to verify.</>
            : "No direct category match from your listed skills yet — browse the verified portals below and check each vacancy's stated requirements."}</p>
        </>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/workspace/cv" className="btn-secondary">Build your CV</Link>
        <Link href="/alerts" className="btn-secondary">Create a job alert</Link>
        <Link href="/workspace" className="btn-secondary">Track applications</Link>
      </div>
    </section>
  );
}

"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Country, Course, Scholarship } from "@/lib/types";
import { lifecycleState } from "@/lib/types";
import { CountryCard, ScholarshipCard } from "./ui";
import { SaveButton } from "./SaveButton";

const selectCls = "rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700";
const inputCls = "min-w-0 flex-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm";

export function ScholarshipFinder({ items }: { items: Scholarship[] }) {
  const [q, setQ] = useState(""); const [funding, setFunding] = useState("all");
  const [level, setLevel] = useState("all"); const [dest, setDest] = useState("all");
  const [fully, setFully] = useState("all"); const [status, setStatus] = useState("active");
  const destinations = useMemo(() => [...new Set(items.map((s) => s.destination))].sort(), [items]);
  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get("funding");
    if (f && ["Government", "European Union", "University", "Regional (need-based)"].includes(f)) setFunding(f);
  }, []);

  const filtered = items.filter((s) =>
    (funding === "all" || s.fundingType === funding) &&
    (level === "all" || s.levels.includes(level as Scholarship["levels"][number])) &&
    (dest === "all" || s.destination === dest) &&
    (fully === "all" || (fully === "full") === s.fullyFunded) &&
    (status === "all" || (status === "active"
      ? ["open", "closing-soon", "urgent", "check", "upcoming"].includes(lifecycleState(s))
      : status === "closed" ? ["closed", "archived"].includes(lifecycleState(s))
      : lifecycleState(s) === status)) &&
    (s.name + s.provider + s.subjects.join(" ")).toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="search" aria-label="Filter scholarships">
        <input aria-label="Search scholarships" placeholder="Search scholarships…" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
        <select aria-label="Funding type" value={funding} onChange={(e) => setFunding(e.target.value)} className={selectCls}>
          <option value="all">All funding types</option><option>Government</option><option>European Union</option>
          <option>University</option><option>Regional (need-based)</option>
        </select>
        <select aria-label="Study level" value={level} onChange={(e) => setLevel(e.target.value)} className={selectCls}>
          <option value="all">All levels</option><option>Bachelor&apos;s</option><option>Master&apos;s</option><option>PhD</option><option>Research</option>
        </select>
        <select aria-label="Destination" value={dest} onChange={(e) => setDest(e.target.value)} className={selectCls}>
          <option value="all">All destinations</option>
          {destinations.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select aria-label="Fully or partially funded" value={fully} onChange={(e) => setFully(e.target.value)} className={selectCls}>
          <option value="all">Full + partial</option><option value="full">Fully funded</option><option value="partial">Partial / contribution</option>
        </select>
        <select aria-label="Application status" value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls}>
          <option value="active">Open + closing soon (default)</option>
          <option value="open">Open</option><option value="closing-soon">Closing soon (≤30 days)</option>
          <option value="urgent">Closing within 7 days</option><option value="upcoming">Upcoming</option>
          <option value="closed">Closed / archived</option><option value="check">Check official site</option>
          <option value="all">All statuses</option>
        </select>
      </div>
      <p className="mt-4 text-sm text-slate-500" aria-live="polite">{filtered.length} scholarship{filtered.length === 1 ? "" : "s"} found</p>
      {filtered.length === 0
        ? <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            <p>No scholarships match those filters. The filters may be too restrictive — expired records are excluded from "open" by design.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-primary" onClick={() => { setQ(""); setFunding("all"); setLevel("all"); setDest("all"); setFully("all"); setStatus("active"); }}>Clear filters</button>
              <a href="https://wa.me/923099201051?text=Assalam%20o%20Alaikum%2C%20I%20need%20scholarship%20guidance." target="_blank" rel="noopener noreferrer" className="btn-secondary">Ask on WhatsApp</a>
            </div>
          </div>
        : <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((s) => <ScholarshipCard key={s.slug} s={s} />)}</div>}
    </div>
  );
}

export function CountryFinder({ items }: { items: Country[] }) {
  const [q, setQ] = useState(""); const [region, setRegion] = useState("all");
  const filtered = items.filter((c) =>
    (region === "all" || c.region === region) &&
    (c.name + c.capital + c.majorCities.join(" ")).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="search" aria-label="Filter countries">
        <input aria-label="Search countries" placeholder="Search countries or cities…" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
        <select aria-label="Region" value={region} onChange={(e) => setRegion(e.target.value)} className={selectCls}>
          <option value="all">All regions</option><option>Europe</option><option>Asia</option><option>North America</option><option>Oceania</option>
        </select>
      </div>
      <p className="mt-4 text-sm text-slate-500" aria-live="polite">{filtered.length} countries</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((c) => <CountryCard key={c.slug} ctry={c} />)}
      </div>
    </div>
  );
}

export function HomeCountries({ items, counts }: {
  items: Country[]; counts: Record<string, { unis: number; scholarships: number }>;
}) {
  const [q, setQ] = useState(""); const [region, setRegion] = useState("all");
  const filtered = items.filter((c) =>
    (region === "all" || c.region === region) &&
    c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="search" aria-label="Filter countries">
        <input aria-label="Search countries" placeholder="Search countries…" value={q}
          onChange={(e) => setQ(e.target.value)} className={inputCls} />
        {["all", "Europe", "Asia", "North America", "Oceania"].map((r) => (
          <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition ${region === r ? "bg-global-blue text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
            {r === "all" ? "All regions" : r}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-slate-600">
          No countries match. <button type="button" className="font-semibold text-global-blue underline"
            onClick={() => { setQ(""); setRegion("all"); }}>Clear filters</button> or browse all countries.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.slice(0, 8).map((c) => (
            <CountryCard key={c.slug} ctry={c}
              universityCount={counts[c.slug]?.unis ?? 0}
              scholarshipCount={counts[c.slug]?.scholarships ?? 0} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CourseFinder({ items }: { items: Course[] }) {
  const [q, setQ] = useState(""); const [level, setLevel] = useState("all");
  const [subject, setSubject] = useState("all"); const [country, setCountry] = useState("all");
  const subjects = useMemo(() => [...new Set(items.map((c) => c.subject))].sort(), [items]);
  const countries = useMemo(() => [...new Set(items.map((c) => c.country))].sort(), [items]);
  const filtered = items.filter((c) =>
    (level === "all" || c.level === level) && (subject === "all" || c.subject === subject) &&
    (country === "all" || c.country === country) &&
    (c.name + c.institution).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="search" aria-label="Filter courses">
        <input aria-label="Search courses" placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
        <select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value)} className={selectCls}>
          <option value="all">All levels</option><option>Bachelor&apos;s</option><option>Master&apos;s</option><option>PhD</option>
        </select>
        <select aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={selectCls}>
          <option value="all">All subjects</option>{subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Country" value={country} onChange={(e) => setCountry(e.target.value)} className={selectCls}>
          <option value="all">All countries</option>{countries.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <p className="mt-4 text-sm text-slate-500" aria-live="polite">{filtered.length} courses</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {filtered.map((c) => (
          <article key={c.slug} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-600">{c.level} · {c.subject}</p>
            <h3 className="mt-1 font-bold leading-snug text-navy-900">{c.name}</h3>
            <p className="mt-1 text-sm text-slate-600">{c.institution} · {c.country}</p>
            <p className="text-sm text-slate-600">{c.duration} · {c.language}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="flex gap-3 text-sm font-semibold">
                <a href={c.officialUrl} target="_blank" rel="noopener noreferrer" className="text-navy-700 hover:underline">Official programme ↗</a>
                {c.scholarshipSlug && <Link href={`/scholarships/${c.scholarshipSlug}`} className="text-navy-700 hover:underline">Scholarship →</Link>}
              </span>
              <SaveButton kind="course" slug={c.slug} title={c.name} href="/courses" />
            </div>
            <p className="mt-2 text-xs text-slate-500">Source: {c.sourceLabel} · Last verified {c.lastVerified}</p>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">No courses match those filters yet.</p>}
    </div>
  );
}

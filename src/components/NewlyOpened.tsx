"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { scholarships } from "@/lib/data/scholarships";
import { programmes, admissionsLabel, admissionsState } from "@/lib/education";
import { isNewlyOpened, lifecycleState, LIFECYCLE_LABEL } from "@/lib/types";
import { DeadlineBadge, ScholarshipCard, VerifiedLine } from "./ui";
import { SaveButton } from "./SaveButton";
import { CoverageNote } from "./Education";

/**
 * Newly Opened discovery layer (entity-agnostic openedAt + lifecycle).
 * Seed records have no openedAt stamps yet — they are stamped when the
 * scheduled checker + review approval publishes a new cycle, or when an
 * upcoming intake's opening date arrives. Empty state stays honest.
 */
export function NewlyOpened({ kind }: { kind: "admissions" | "scholarships" }) {
  const [country, setCountry] = useState("");
  const [level, setLevel] = useState("");
  const [closingSoon, setClosingSoon] = useState(false);
  const [sort, setSort] = useState("newest");

  const newScholarships = useMemo(() => scholarships
    .filter((s) => isNewlyOpened(s))
    .filter((s) => !country || s.destination === country)
    .filter((s) => !level || s.levels.includes(level as never))
    .filter((s) => !closingSoon || ["closing-soon", "urgent"].includes(lifecycleState(s)))
    .sort((a, b) => sort === "deadline"
      ? (a.deadline ?? "9999") < (b.deadline ?? "9999") ? -1 : 1
      : (b.openedAt ?? "") < (a.openedAt ?? "") ? -1 : 1),
  [country, level, closingSoon, sort]);

  const newProgrammes = useMemo(() => programmes
    .filter((p) => isNewlyOpened({ deadline: p.offerings[0]?.applicationDeadline, openedAt: p.offerings[0]?.openedAt }))
    .filter((p) => !country || p.country === country)
    .filter((p) => !level || p.level === level)
    .filter((p) => !closingSoon || ["closing-soon", "urgent"].includes(admissionsState(p)))
    .sort((a, b) => sort === "deadline"
      ? (a.offerings[0]?.applicationDeadline ?? "9999") < (b.offerings[0]?.applicationDeadline ?? "9999") ? -1 : 1
      : (b.offerings[0]?.openedAt ?? "") < (a.offerings[0]?.openedAt ?? "") ? -1 : 1),
  [country, level, closingSoon, sort]);

  const countries = [...new Set(kind === "admissions"
    ? programmes.map((p) => p.country) : scholarships.map((s) => s.destination))].sort();
  const empty = kind === "admissions" ? newProgrammes.length === 0 : newScholarships.length === 0;
  const field = "mb-1 block text-sm font-semibold text-ink";

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-4">
        <div>
          <label htmlFor="no-country" className={field}>Country</label>
          <select id="no-country" value={country} onChange={(e) => setCountry(e.target.value)} className="input">
            <option value="">All countries</option>
            {countries.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="no-level" className={field}>Level</label>
          <select id="no-level" value={level} onChange={(e) => setLevel(e.target.value)} className="input">
            <option value="">Any level</option>
            {["Bachelor's", "Master's", "PhD", "Diploma"].map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="no-sort" className={field}>Sort by</label>
          <select id="no-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="input">
            <option value="newest">Newest opened</option>
            <option value="deadline">Deadline soonest</option>
          </select>
        </div>
        <label className="flex min-h-[44px] items-end gap-2 pb-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={closingSoon} onChange={(e) => setClosingSoon(e.target.checked)}
            className="h-5 w-5 accent-[#155EEF]" />
          Closing within 30 days
        </label>
      </div>

      {empty ? (
        <div className="mt-6 space-y-4">
          <div className="card p-8 text-center">
            <h2 className="t-h5 text-navy-950">
              No new {kind === "admissions" ? "admissions" : "scholarships"} opened in the last 30 days
              in our current coverage
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-slate-600">
              New openings appear here automatically when the source monitor detects them and a reviewer
              approves the record against its official source — never before. Create an alert and we will
              surface new openings in your inbox.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/alerts" className="btn-primary">Create an alert</Link>
              <Link href={kind === "admissions" ? "/courses" : "/scholarships"} className="btn-secondary">
                Browse {kind === "admissions" ? "programmes" : "scholarships"}</Link>
            </div>
          </div>
          <CoverageNote />
        </div>
      ) : kind === "scholarships" ? (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {newScholarships.map((s) => (
            <div key={s.slug}>
              <p className="mb-1 text-xs font-semibold text-success">
                🆕 Opened {s.openedAt?.slice(0, 10)} · {LIFECYCLE_LABEL[lifecycleState(s)]}
              </p>
              <ScholarshipCard s={s} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {newProgrammes.map((p) => (
            <article key={p.slug} className="card p-5">
              <p className="text-xs font-semibold text-success">
                🆕 Admissions opened {p.offerings[0]?.openedAt?.slice(0, 10)} · {admissionsLabel(p)}
              </p>
              <h3 className="t-h5 mt-1 text-navy-950">
                <Link href={`/courses/${p.slug}`} className="hover:text-global-blue">{p.name}</Link></h3>
              <p className="text-sm text-muted">{p.institution} · {p.country} · {p.awardLevel} · {p.subject}</p>
              {p.offerings[0]?.applicationDeadline && (
                <div className="mt-2"><DeadlineBadge deadline={p.offerings[0].applicationDeadline} /></div>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <SaveButton kind="course" slug={p.slug} title={p.name} href={`/courses/${p.slug}`} country={p.country} />
                <a href={p.officialUrl} target="_blank" rel="noopener noreferrer"
                  className="text-sm font-semibold text-global-blue hover:underline">Official apply page ↗</a>
              </div>
              <div className="mt-2"><VerifiedLine sourceUrl={p.sourceUrl} sourceLabel={p.sourceLabel} lastVerified={p.lastVerified} /></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

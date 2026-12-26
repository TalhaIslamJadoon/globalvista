import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { scholarships, scholarshipBySlug } from "@/lib/data/scholarships";
import { Breadcrumbs, StatusBadge, VerifiedLine, WhatsAppCTA } from "@/components/ui";
import { SaveButton } from "@/components/SaveButton";
import { EligibilityChecker } from "@/components/Matches";
import { Money } from "@/components/Currency";
import { ShareButtons } from "@/components/Legal";
import { GuidanceCTA, AddToCalendar } from "@/components/Leads";
import { lifecycleState, LIFECYCLE_LABEL } from "@/lib/types";

export function generateStaticParams() { return scholarships.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = scholarshipBySlug((await params).slug);
  if (!s) return {};
  return {
    title: `${s.name} — Eligibility, Coverage & Deadline`,
    description: s.coverage.note.slice(0, 155),
    alternates: { canonical: `/scholarships/${s.slug}` },
  };
}

export default async function ScholarshipPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = scholarshipBySlug((await params).slug);
  if (!s) notFound();
  const coverageRows: [string, boolean][] = [
    ["Tuition fees", s.coverage.tuition], ["Monthly stipend", s.coverage.stipend],
    ["Accommodation", s.coverage.accommodation], ["Airfare", s.coverage.airfare],
    ["Health insurance", s.coverage.insurance],
  ];
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Scholarships", href: "/scholarships" }, { label: s.name }]} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-navy-600">{s.fundingType} · {s.provider}</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight text-navy-950 sm:text-4xl">{s.name}</h1>
          <p className="mt-2 text-slate-600">
            Destination: {s.destinationSlug
              ? <Link href={`/countries/${s.destinationSlug}`} className="font-medium text-navy-700 hover:underline">{s.destination}</Link>
              : s.destination} · Levels: {s.levels.join(", ")} · Subjects: {s.subjects.join(", ")}
          </p>
        </div>
        <div className="flex items-center gap-2"><StatusBadge s={s} /><SaveButton kind="scholarship" slug={s.slug} title={s.name} href={`/scholarships/${s.slug}`} /></div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-navy-950">What it covers</h2>
            <p className="mt-1 text-sm font-semibold text-slate-600">{s.fullyFunded ? "Fully funded (checked against actual coverage)" : "Partial funding / contribution — read the breakdown"}</p>
            <table className="mt-4 w-full text-sm">
              <tbody>
                {coverageRows.map(([label, yes]) => (
                  <tr key={label} className="border-b border-slate-100 last:border-0">
                    <th scope="row" className="py-2.5 text-left font-medium text-slate-700">{label}</th>
                    <td className={`py-2.5 text-right font-bold ${yes ? "text-emerald-700" : "text-slate-400"}`}>{yes ? "✓ Covered" : "— Not covered"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 leading-relaxed text-slate-700">{s.coverage.note}</p>
            {s.stipend && (
              <p className="mt-3 text-slate-700">Verified stipend:{" "}
                <Money amount={s.stipend.amount} currency={s.stipend.currency} per={s.stipend.frequency} />
              </p>
            )}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-navy-950">Eligibility</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{s.eligibility}</p>
            <h2 className="mt-6 text-xl font-bold text-navy-950">Deadline</h2>
            <p className="mt-2 leading-relaxed text-slate-700">
              {s.deadline ? <><strong>{s.deadline}</strong>. </> : null}{s.deadlineNote}
            </p>
            <VerifiedLine sourceUrl={s.sourceUrl} sourceLabel={s.sourceLabel} lastVerified={s.lastVerified} />
          </section>
        </div>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-950">Apply officially</h2>
          <p className="mt-2 text-sm text-slate-600">
            Applications are submitted on the provider&apos;s official portal. GlobalVista never submits
            on your behalf and never charges for access to this information.
          </p>
          <a href={s.applyUrl} target="_blank" rel="noopener noreferrer"
            className="mt-4 block rounded-full bg-navy-800 px-6 py-3 text-center font-semibold text-white transition hover:bg-navy-700">
            Official application site ↗
          </a>
          <Link href="/match" className="mt-3 block rounded-full border border-navy-700 px-6 py-3 text-center font-semibold text-navy-800 transition hover:bg-slate-50">
            🎯 Check my match
          </Link>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            A match or eligibility summary is not a guarantee of selection. Deadlines and rules can
            change — the official site is the final word.
          </p>
        </aside>
      </div>
      <EligibilityChecker s={s} />
      <section className="card mt-8 p-6" aria-label="Document checklist">
        <h2 className="t-h5 text-navy-950">Printable document checklist</h2>
        <p className="mt-1 text-sm text-muted">General preparation list — the official call is the final word. Print this page (Ctrl/Cmd+P) for a clean copy.</p>
        <ul className="mt-3 space-y-2 text-slate-700">
          {["Passport / national ID (valid beyond programme end)", "Academic transcripts + degree certificate (attested where required)",
            "English/language evidence as published", "CV", "Motivation letter / statement of purpose",
            "Reference letters", "Research proposal (research degrees)", "Official application submitted before the deadline"]
            .map((item) => <li key={item}>☐ {item}</li>)}
        </ul>
        <p className="mt-3 text-sm text-muted">Lifecycle: {LIFECYCLE_LABEL[lifecycleState(s)]}
          {s.previousCycleSlug ? <> · previous cycle: <Link href={`/scholarships/${s.previousCycleSlug}`} className="text-global-blue hover:underline">{s.previousCycleSlug}</Link> (history preserved)</> : null}
        </p>
        <div className="no-print mt-4"><ShareButtons title={s.name} path={`/scholarships/${s.slug}`} /></div>
      </section>
      {s.deadline && <div className="mt-6"><AddToCalendar title={s.name} date={s.deadline}
        description={`Official application deadline. Apply at ${s.applyUrl} (source checked ${s.lastVerified}).`} /></div>}
      <GuidanceCTA context={s.name} />
      <div className="mt-12"><WhatsAppCTA context={s.name} /></div>
    </div>
  );
}

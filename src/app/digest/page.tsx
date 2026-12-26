import type { Metadata } from "next";
import Link from "next/link";
import { scholarships } from "@/lib/data/scholarships";
import { programmes, admissionsState } from "@/lib/education";
import { isNewlyOpened, lifecycleState } from "@/lib/types";
import { Breadcrumbs, DeadlineBadge, PageHeader, ScholarshipCard } from "@/components/ui";
import { DigestCapture } from "@/components/Leads";
import { ShareButtons } from "@/components/Legal";
const week = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
export const metadata: Metadata = {
  title: `Scholarship & Admissions Deadline Digest — ${week}`,
  description: "This week's newly opened and closing-soon scholarships and admissions, from verified GlobalVista data.",
  alternates: { canonical: "/digest" },
};
export default function Page() {
  const newly = scholarships.filter((s) => isNewlyOpened(s, 7));
  const closing = scholarships
    .filter((s) => ["closing-soon", "urgent"].includes(lifecycleState(s)))
    .sort((a, b) => (a.deadline ?? "") < (b.deadline ?? "") ? -1 : 1);
  const open = scholarships.filter((s) => lifecycleState(s) === "open")
    .sort((a, b) => (a.deadline ?? "9999") < (b.deadline ?? "9999") ? -1 : 1).slice(0, 6);
  const admClosing = programmes.filter((p) => ["closing-soon", "urgent"].includes(admissionsState(p)));
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Weekly digest" }]} />
      <PageHeader title={`Deadline digest — week of ${week}`}
        intro="Newly opened and closing-soon opportunities from verified records. Share it with a friend who is applying." />
      <div className="card max-w-2xl p-6">
        <h2 className="t-h5 text-navy-950">Scholarship & Admissions Deadline Digest</h2>
        <p className="mb-4 mt-1 text-sm text-slate-600">One email a week when it launches — no spam, unsubscribe anytime.</p>
        <DigestCapture />
        <div className="mt-4"><ShareButtons title="GlobalVista deadline digest" path="/digest" /></div>
      </div>
      <h2 className="t-h4 mt-12 text-navy-950">🆕 Newly opened this week ({newly.length})</h2>
      {newly.length === 0
        ? <p className="mt-2 text-slate-600">No new cycles opened this week in our current coverage. <Link href="/scholarships/new" className="font-semibold text-global-blue hover:underline">See last 30 days</Link>.</p>
        : <div className="mt-4 grid gap-5 md:grid-cols-3">{newly.map((s) => <ScholarshipCard key={s.slug} s={s} />)}</div>}
      <h2 className="t-h4 mt-12 text-navy-950">⏰ Closing soon ({closing.length + admClosing.length})</h2>
      {closing.length + admClosing.length === 0
        ? <p className="mt-2 text-slate-600">Nothing closes in the next 30 days in our verified records.</p>
        : <ul className="mt-4 space-y-3">{closing.map((s) => (
            <li key={s.slug} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <span><Link href={`/scholarships/${s.slug}`} className="font-semibold text-ink hover:text-global-blue">{s.name}</Link>
                <span className="block text-sm text-muted">{s.provider} · {s.destination}</span></span>
              {s.deadline && <DeadlineBadge deadline={s.deadline} />}
            </li>))}</ul>}
      <h2 className="t-h4 mt-12 text-navy-950">Currently open — nearest deadlines</h2>
      <div className="mt-4 grid gap-5 md:grid-cols-3">
        {open.map((s) => <ScholarshipCard key={s.slug} s={s} />)}
      </div>
    </div>
  );
}

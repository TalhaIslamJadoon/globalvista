import type { Metadata } from "next";
import Link from "next/link";
import { countries } from "@/lib/data/countries";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
import { EmployerDirectory, CareerMatch } from "@/components/Jobs";
import { JOB_CATEGORIES } from "@/lib/data/programmes";

export const metadata: Metadata = {
  title: "Work Abroad & International Jobs",
  description: "Verified employer portals, how sponsorship and work permits really work, and career matching from your profile. No invented vacancies — never pay for a job.",
  alternates: { canonical: "/jobs" },
};

export default function JobsPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Jobs" }]} />
      <PageHeader title="Work abroad & international jobs"
        intro="Verified employer and programme portals with official careers links, honest sponsorship guidance, and career matching from your profile. We never invent vacancies, salaries or sponsorship — a listing appears only when its employer and source are verified." />

      <div className="mb-8 rounded-2xl border border-warning/40 bg-amber-50 p-5" role="note">
        <p className="font-bold text-navy-950">⚠️ Never pay for a job.</p>
        <p className="mt-1 text-slate-800">Legitimate employers and the United Nations never charge application, interview or &ldquo;visa processing&rdquo; fees to personal accounts. Read our <Link href="/stay-safe" className="font-semibold text-global-blue underline">scam-protection centre</Link> before paying anyone anything.</p>
      </div>

      <CareerMatch />

      <section className="mt-10">
        <h2 className="t-h3 text-navy-950">Verified employer portals</h2>
        <p className="mt-2 max-w-3xl text-slate-600">Apply through these official portals today. The <Link href="/jobs/employers" className="font-semibold text-global-blue underline">employer directory</Link> grows as employers are verified; lifecycle states (open / closing soon / closed / newly opened) apply to every listing.</p>
        <div className="mt-5"><EmployerDirectory /></div>
      </section>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="t-h4 text-navy-950">How sponsorship really works</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
            <li>A job being in another country does <strong>not</strong> mean the employer sponsors a work visa. Sponsorship exists only when the employer states it and the country&apos;s rules allow it for that role.</li>
            <li>In most systems the <strong>employer</strong> applies for your work permit step — an agent cannot sell you a work permit independently of a real employer.</li>
            <li>Licensed roles (healthcare, driving, security, trades) usually require recognised qualifications in the destination. Check recognition before paying for any course or test.</li>
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="t-h4 text-navy-950">Job categories</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {JOB_CATEGORIES.map((cat) => (
              <span key={cat} className="rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-slate-700">{cat}</span>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-600">Full-time, part-time, contract, remote, internships and apprenticeships — each verified listing shows employer verification, pay transparency and whether sponsorship is explicitly offered.</p>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="t-h3 text-navy-950">Start with the country rules</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {countries.map((c) => (
            <Link key={c.slug} href={`/countries/${c.slug}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-global-blue hover:text-global-blue">
              {c.flag} {c.name}
            </Link>
          ))}
        </div>
        <p className="mt-5 text-slate-600">Also see the <Link href="/visas" className="font-semibold text-global-blue underline">Visa &amp; Immigration centre</Link> and <Link href="/guides/avoiding-consultancy-scams" className="font-semibold text-global-blue underline">avoiding consultancy scams</Link>.</p>
      </section>
      <div className="mt-12"><WhatsAppCTA context="work abroad" /></div>
    </div>
  );
}

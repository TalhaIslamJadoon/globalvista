import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { programmes, programmeBySlug, verificationLabel } from "@/lib/education";
import { scholarshipBySlug } from "@/lib/data/scholarships";
import { Breadcrumbs, VerifiedLine, WhatsAppCTA } from "@/components/ui";
import { SaveButton } from "@/components/SaveButton";
import { GuidanceCTA } from "@/components/Leads";

export function generateStaticParams() { return programmes.map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = programmeBySlug((await params).slug);
  if (!p) return {};
  return { title: `${p.name} — ${p.institution}`,
    description: `${p.awardLevel} programme in ${p.subject}, ${p.country}. Fees, intakes and eligibility on the official programme page.`,
    alternates: { canonical: `/courses/${p.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = programmeBySlug((await params).slug);
  if (!p) notFound();
  const scholarship = p.scholarshipSlug ? scholarshipBySlug(p.scholarshipSlug) : undefined;
  const offering = p.offerings[0];
  const fee = offering?.fees[0];
  const facts: [string, string][] = [
    ["Award level", p.awardLevel], ["Subject", p.subject], ["Duration", p.duration],
    ["Language of instruction", `${p.language} (BCP-47: ${p.languageTag})`],
    ["Study load", p.studyLoad], ["Intake model", p.intakeModel],
    ["Delivery mode", offering?.deliveryMode ?? "Not stated"],
    ["International applicants", offering?.internationalAvailable === null ? "Not confirmed — check official page" : offering?.internationalAvailable ? "Yes" : "No"],
  ];
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Courses", href: "/courses" }, { label: p.name }]} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{p.awardLevel} · {p.subject} · {p.country}</p>
          <h1 className="t-h2 mt-1 text-navy-950">{p.name}</h1>
          <p className="mt-2 text-slate-600">
            {p.institutionSlug
              ? <Link href={`/universities/${p.institutionSlug}`} className="font-medium text-global-blue hover:underline">{p.institution}</Link>
              : p.institution}
          </p>
        </div>
        <SaveButton kind="course" slug={p.slug} title={p.name} href={`/courses/${p.slug}`} country={p.country} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6" aria-label="Programme facts">
            <h2 className="t-h5 text-navy-950">Programme facts</h2>
            <dl className="mt-4">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 text-sm last:border-0">
                  <dt className="font-medium text-slate-600">{k}</dt><dd className="text-right font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="card p-6" aria-label="Fees">
            <h2 className="t-h5 text-navy-950">Fees</h2>
            <p className="mt-2 text-slate-700">
              {fee && fee.amount !== null
                ? `${fee.amount} ${fee.currency} ${fee.billingBasis} (${fee.studentCategory}, ${fee.academicYear})`
                : <><strong>Tuition not published/confirmed</strong> in our verified record — that never means free.
                    The official programme page carries the current fee schedule with currency, billing basis
                    and applicant category.</>}
            </p>
          </section>
          <section className="card p-6" aria-label="Intakes and deadlines">
            <h2 className="t-h5 text-navy-950">Intakes & deadlines</h2>
            <p className="mt-2 text-slate-700">
              {offering?.applicationDeadline
                ? `Deadline ${offering.applicationDeadline}${offering.deadlineTimezone ? ` (${offering.deadlineTimezone})` : ""} — status: ${offering.status}.`
                : "No verified intake deadline in our record yet — check the official page. Past intakes are archived, never shown as open."}
            </p>
            {scholarship && (
              <p className="mt-3 text-slate-700">
                Linked scholarship: <Link href={`/scholarships/${scholarship.slug}`} className="font-semibold text-global-blue hover:underline">{scholarship.name}</Link>
                {scholarship.deadline ? ` — deadline ${scholarship.deadline}` : " — deadline varies, see scholarship page"}.
              </p>
            )}
          </section>
          <section className="card p-6" aria-label="Sources">
            <h2 className="t-h5 text-navy-950">Sources & freshness</h2>
            <p className="mt-2 text-sm text-muted">
              {verificationLabel(p.verificationStatus)} · source priority class {p.sourcePriorityClass} ·
              last checked {p.lastVerified} · next review due {p.nextReviewDue}
            </p>
            <VerifiedLine sourceUrl={p.sourceUrl} sourceLabel={p.sourceLabel} lastVerified={p.lastVerified} />
            <Link href={`/report-correction?record=${encodeURIComponent("Programme: " + p.name)}`}
              className="mt-3 inline-block text-sm font-semibold text-global-blue hover:underline">Report a correction</Link>
          </section>
        </div>
        <aside className="card h-fit p-6">
          <h2 className="t-h5 text-navy-950">Apply officially</h2>
          <p className="mt-2 text-sm text-slate-600">
            The button below leaves GlobalVista for the institution&apos;s official page. GlobalVista guidance
            is free information; official application and tuition fees remain yours to pay.
          </p>
          <a href={p.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 w-full">
            Official programme page ↗</a>
          <Link href="/compare-programmes" className="btn-secondary mt-3 w-full">Compare programmes</Link>
          {scholarship && <Link href={`/scholarships/${scholarship.slug}#eligibility`} className="btn-secondary mt-3 w-full">Check scholarship eligibility</Link>}
        </aside>
      </div>
      <GuidanceCTA context={p.name} />
      <div className="mt-12"><WhatsAppCTA context={p.name} /></div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { countries } from "@/lib/data/countries";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";

export const metadata: Metadata = {
  title: "Visa & Immigration Centre",
  description: "Student, work and visitor visa routes explained, with official immigration authority links for every destination. General information, not legal advice.",
  alternates: { canonical: "/visas" },
};

const TYPES = [
  { icon: "🎓", title: "Student visas", body: "Admission first, then the visa: a CAS (UK), letter of acceptance + attestation (Canada), CoE (Australia), Universitaly validation (Italy) or equivalent. You must show tuition and living funds from traceable sources, health cover where required, and genuine study intent. Work rights during study and post-study routes are set by each country and change by policy." },
  { icon: "💼", title: "Work visas", body: "Almost always employer-led: a real job offer from an employer authorised to sponsor, a role that meets salary/skill thresholds, and recognised qualifications for licensed occupations. A visitor visa never allows work, and no agent can issue a work permit without the employer and the government." },
  { icon: "🧳", title: "Visitor & tourist visas", body: "Short stays for tourism, family visits or business meetings. Officers assess your ties to home, funds, travel history and the credibility of your plan. Visitor status does not allow employment or long-term study, and overstaying damages every future application." },
  { icon: "👨‍👩‍👧", title: "Family & dependent visas", body: "Partners and children of students and workers follow rules that have tightened in several countries recently. Check whether your route allows dependants at all, and what maintenance funds are required, on the official site before choosing a programme for family reasons." },
  { icon: "🏠", title: "Residence & citizenship pathways", body: "Permanent residence and naturalisation follow years of lawful residence, language and integration requirements that differ widely by country. Treat any 'guaranteed PR' or 'citizenship in months' marketing as a red flag and read the official pathway rules." },
];

export default function VisasPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Visas" }]} />
      <PageHeader title="Visa & immigration centre"
        intro="General information about the main visa routes, with a direct link to the official immigration authority for every destination we cover. Fees and processing times change often, so we link the official source instead of republishing figures that go stale. This is not legal representation and no outcome can be guaranteed." />

      <div className="grid gap-4 md:grid-cols-2">
        {TYPES.map((t) => (
          <section key={t.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-navy-950"><span aria-hidden>{t.icon}</span> {t.title}</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{t.body}</p>
          </section>
        ))}
        <section className="rounded-2xl bg-navy-900 p-6 text-white shadow-sm">
          <h2 className="text-lg font-bold">Preliminary assessment</h2>
          <p className="mt-2 leading-relaxed text-slate-200">
            Answer a few questions (nationality, purpose, destination, funds, family) for a
            preliminary requirements report with official links — informational only, never a
            legal decision or guarantee.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/visas/assessment" className="rounded-lg bg-white px-4 py-2 font-semibold text-navy-950">Start assessment</Link>
            <Link href="/visas/relocation" className="rounded-lg border border-white/40 px-4 py-2 font-semibold text-white">Relocation checklist</Link>
            <Link href="/stay-safe" className="rounded-lg border border-white/40 px-4 py-2 font-semibold text-white">Stay safe</Link>
          </div>
        </section>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold text-navy-950">Official immigration authorities by country</h2>
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr><th scope="col" className="px-4 py-3 font-semibold">Country</th><th scope="col" className="px-4 py-3 font-semibold">Official source</th><th scope="col" className="px-4 py-3 font-semibold">Last verified</th></tr>
            </thead>
            <tbody>
              {countries.map((c) => (
                <tr key={c.slug} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-navy-900">
                    <Link href={`/countries/${c.slug}`} className="hover:underline">{c.flag} {c.name}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-navy-700 underline decoration-sky-accent underline-offset-2 hover:text-navy-600">
                      {c.sourceLabel} ↗
                    </a>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{c.lastVerified}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="mt-12"><WhatsAppCTA context="visa guidance" /></div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { countries } from "@/lib/data/countries";
import { Breadcrumbs, PageHeader, WhatsAppCTA, VerifiedLine } from "@/components/ui";
import { ArrivalChecklist } from "@/components/Centres";

export const metadata: Metadata = {
  title: "Travel, Accommodation & Student Living",
  description: "Destination guides, arrival checklist and honest accommodation guidance for seeded countries. No fake listings or prices — booking happens on official/well-known providers with disclosure.",
  alternates: { canonical: "/travel" },
};

export default function TravelPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Travel & living" }]} />
      <PageHeader title="Travel, accommodation & student living"
        intro="Destination guides from our verified country records, a student arrival checklist, and honest housing guidance. We do not invent listings, prices or availability — when booking links appear they go to official or well-known providers, clearly disclosed." />
      <ArrivalChecklist />
      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <article className="card p-6">
          <h2 className="t-h4 text-navy-950">Accommodation guidance</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
            <li>Start with your university&apos;s official housing office and verified student residences.</li>
            <li>Never transfer a deposit for a room you cannot verify — video-call viewing, written contract, landlord identity.</li>
            <li>Budget with our <Link href="/tools/cost-estimator" className="font-semibold text-global-blue underline">cost estimator</Link> (living-cost ranges only where data supports them).</li>
            <li>Verified accommodation listings with price basis, deposit and availability timestamps publish here as providers are verified.</li>
          </ul>
        </article>
        <article className="card p-6">
          <h2 className="t-h4 text-navy-950">Travel essentials</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
            <li>Check entry requirements on the destination&apos;s official immigration site before booking.</li>
            <li>Passport validity, insurance and medical rules differ by country and nationality.</li>
            <li>Never pay anyone who guarantees a visa — see <Link href="/stay-safe" className="font-semibold text-global-blue underline">stay safe</Link>.</li>
          </ul>
        </article>
      </section>
      <section className="mt-10">
        <h2 className="t-h3 text-navy-950">Destination guides</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <article key={c.slug} className="card flex flex-col p-5">
              <h3 className="font-bold text-navy-950">{c.flag} {c.name}</h3>
              <p className="mt-1 text-sm text-muted">Capital {c.capital} • {c.majorCities.slice(0, 3).join(", ")} • {c.currency}</p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-700">{c.livingCostNote}</p>
              <Link href={`/countries/${c.slug}`} className="mt-3 font-semibold text-global-blue underline">Country guide →</Link>
              <div className="mt-2"><VerifiedLine sourceUrl={c.sourceUrl} sourceLabel={c.sourceLabel} lastVerified={c.lastVerified} /></div>
            </article>
          ))}
        </div>
      </section>
      <div className="mt-12"><WhatsAppCTA context="travel and student living" /></div>
    </div>
  );
}

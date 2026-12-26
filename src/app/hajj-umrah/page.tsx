import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
import { ProviderSubmission } from "@/components/Centres";

export const metadata: Metadata = {
  title: "Hajj & Umrah Information Centre",
  description: "Official Saudi guidance (Nusuk, Ministry of Hajj and Umrah), preparation checklist and licensed-provider verification. No invented packages or prices.",
  alternates: { canonical: "/hajj-umrah" },
};

const OFFICIAL = [
  { label: "Nusuk — official pilgrim platform", url: "https://www.nusuk.sa/en/about/", note: "Permits, Rawdah visits and pilgrimage services, supervised by the Ministry of Hajj and Umrah." },
  { label: "Nusuk Umrah — apply directly", url: "https://umrah.nusuk.sa/", note: "Umrah visa and services without an intermediary, launched by the Ministry." },
  { label: "Ministry of Hajj and Umrah", url: "https://haj.gov.sa/en/Media-Center/Ministry-News/Ministry-of-Hajj-and-Umrah-launches-Nusuk-Umrah-service-to-enable-pilgrims-from-outside-the-Kingdom", note: "Official ministry announcements and guidance." },
];

export default function HajjUmrahPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Hajj & Umrah" }]} />
      <PageHeader title="Hajj & Umrah information centre"
        intro="Official guidance first, always. Package comparison publishes only for licensed providers whose authorization we have verified — we never invent packages, prices or availability, and we separate official Hajj allocation from private marketing." />
      <section className="grid gap-4 md:grid-cols-3">
        {OFFICIAL.map((o) => (
          <article key={o.url} className="card flex flex-col p-5">
            <h2 className="font-bold text-navy-950">{o.label}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-700">{o.note}</p>
            <a href={o.url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4">Official site ↗</a>
            <p className="mt-2 text-[13px] text-muted">Verified 2026-12-26. Beware fake Nusuk look-alike sites — type the address yourself.</p>
          </article>
        ))}
      </section>
      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <article className="card p-6">
          <h2 className="t-h4 text-navy-950">Preparation checklist</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
            <li>Passport validity and visa/permit through official channels only.</li>
            <li>Health requirements and vaccinations as announced by Saudi authorities for your season.</li>
            <li>For Pakistan: Government Hajj scheme via the Ministry of Religious Affairs, or licensed private Hajj Group Organizers — verify the licence.</li>
            <li>Confirm in writing: hotel name and distance from Haram, transport, meals, total price and exclusions. Keep every receipt.</li>
            <li>Report scams via our <Link href="/stay-safe" className="font-semibold text-global-blue underline">stay-safe centre</Link>.</li>
          </ul>
        </article>
        <article className="card p-6">
          <h2 className="t-h4 text-navy-950">Package comparison</h2>
          <p className="mt-3 leading-relaxed text-slate-700">
            No verified provider packages are published yet — honest empty state, not invented offers.
            When providers pass licence verification, comparison shows duration, dates, hotel distance/category,
            transport, meals, flights, visa handling, group size, exclusions and total price basis side by side.
          </p>
        </article>
      </section>
      <div className="mt-8"><ProviderSubmission /></div>
      <p className="mt-6 text-sm text-muted">Religious-services disclaimer: GlobalVista provides information and provider verification only. Ritual guidance should be taken from qualified scholars and official Saudi guidance; we make no religious rulings.</p>
      <div className="mt-10"><WhatsAppCTA context="Hajj and Umrah guidance" /></div>
    </div>
  );
}

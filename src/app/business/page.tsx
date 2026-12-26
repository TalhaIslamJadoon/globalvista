import type { Metadata } from "next";
import Link from "next/link";
import { countries } from "@/lib/data/countries";
import { Breadcrumbs, PageHeader, WhatsAppCTA, VerifiedLine } from "@/components/ui";

export const metadata: Metadata = {
  title: "Business, Investment & Entrepreneurship",
  description: "Country business guides with official investment-authority links and entrepreneur visa pathways. Educational information, not financial or legal advice.",
  alternates: { canonical: "/business" },
};

export default function BusinessPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Business" }]} />
      <PageHeader title="Business, investment & entrepreneurship"
        intro="Country-by-country starting points: company formation overview, official investment authorities and entrepreneur pathways cross-linked to our visa centre. Educational information only — not financial, tax or legal advice, and no investment return is ever guaranteed." />
      <section className="grid gap-4 md:grid-cols-2">
        {[
          ["Company formation", "Register through the official companies registry of the destination; requirements (local director, capital, address) differ by country and entity type. Beware agents selling 'shelf companies with bank account and visa' as one package."],
          ["Entrepreneur & investor visas", "Most routes require a genuine business plan, proof of funds and job creation — amounts are set by governments and change. Start from the official immigration authority, not marketing pages."],
          ["Trade & export", "Use official trade-promotion bodies and chambers; verify buyers independently and use secure payment terms for first orders."],
          ["Franchise & partnerships", "Verify the franchisor's registration, existing outlets and full fee schedule in writing before any payment."],
        ].map(([title, body]) => (
          <article key={title} className="card p-6">
            <h2 className="t-h4 text-navy-950">{title}</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{body}</p>
          </article>
        ))}
      </section>
      <section className="mt-10">
        <h2 className="t-h3 text-navy-950">Country business guides</h2>
        <p className="mt-2 max-w-3xl text-slate-600">Each guide links the official government source we verified. Entrepreneur pathways: see the <Link href="/visas/assessment" className="font-semibold text-global-blue underline">visa assessment</Link> (Business purpose).</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <article key={c.slug} className="card flex flex-col p-5">
              <h3 className="font-bold text-navy-950">{c.flag} Business in {c.name}</h3>
              <p className="mt-1 text-sm text-muted">{c.capital} • {c.currency} • {c.languages.join("/")}</p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-700">{c.immigrationOverview.split(".")[0]}.</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link href={`/countries/${c.slug}`} className="font-semibold text-global-blue underline">Country guide →</Link>
                <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-global-blue underline">Official source ↗</a>
              </div>
              <div className="mt-2"><VerifiedLine sourceUrl={c.sourceUrl} sourceLabel={c.sourceLabel} lastVerified={c.lastVerified} /></div>
            </article>
          ))}
        </div>
      </section>
      <div className="mt-12"><WhatsAppCTA context="business abroad" /></div>
    </div>
  );
}

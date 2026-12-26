import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countries, countryBySlug } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { universities } from "@/lib/data/universities";
import { Breadcrumbs, ScholarshipCard, VerifiedLine, WhatsAppCTA } from "@/components/ui";
import { GuidanceCTA } from "@/components/Leads";
import { SaveButton } from "@/components/SaveButton";

export function generateStaticParams() { return countries.map((c) => ({ slug: c.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = countryBySlug((await params).slug);
  if (!c) return {};
  return {
    title: `Study in ${c.name} — Universities, Scholarships & Visa`,
    description: c.educationOverview.slice(0, 155),
    alternates: { canonical: `/countries/${c.slug}` },
  };
}

export default async function CountryPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = countryBySlug((await params).slug);
  if (!c) notFound();
  const relatedScholarships = scholarships.filter((s) => s.destinationSlug === c.slug);
  const relatedUnis = universities.filter((u) => u.countrySlug === c.slug);

  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Countries", href: "/countries" }, { label: c.name }]} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-navy-950"><span aria-hidden>{c.flag}</span> {c.name}</h1>
          <p className="mt-2 text-slate-600">Capital {c.capital} · {c.majorCities.join(" · ")}</p>
          <p className="text-slate-600">Languages: {c.languages.join(", ")} · Currency: {c.currency} · Region: {c.region}</p>
        </div>
        <SaveButton kind="country" slug={c.slug} title={c.name} href={`/countries/${c.slug}`} />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-xl font-bold text-navy-950">Education in {c.name}</h2>
          <p className="mt-2 leading-relaxed text-slate-700">{c.educationOverview}</p>
          <h2 className="mt-6 text-xl font-bold text-navy-950">Visa & immigration overview</h2>
          <p className="mt-2 leading-relaxed text-slate-700">{c.immigrationOverview}</p>
          <h2 className="mt-6 text-xl font-bold text-navy-950">Living costs</h2>
          <p className="mt-2 leading-relaxed text-slate-700">{c.livingCostNote}</p>
          <VerifiedLine sourceUrl={c.sourceUrl} sourceLabel={c.sourceLabel} lastVerified={c.lastVerified} />
        </section>
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-950">Official links</h2>
          <ul className="mt-3 space-y-2">
            {c.officialLinks.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-medium text-navy-700 underline decoration-sky-accent underline-offset-2 hover:text-navy-600">
                  {l.label} ↗
                </a>
              </li>
            ))}
            <li><Link href="/visas" className="font-medium text-navy-700 hover:underline">Visa & immigration centre →</Link></li>
            <li><Link href="/match" className="font-medium text-navy-700 hover:underline">🎯 Match scholarships to my profile →</Link></li>
          </ul>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            Immigration rules change. This overview is general information, not legal advice — the official
            authority linked above is the final word for your case.
          </p>
        </aside>
      </div>

      {relatedScholarships.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold text-navy-950">Scholarships for {c.name}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedScholarships.map((s) => <ScholarshipCard key={s.slug} s={s} />)}
          </div>
        </section>
      )}
      {relatedUnis.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold text-navy-950">Universities in {c.name} on GlobalVista</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {relatedUnis.map((u) => (
              <article key={u.slug} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-bold text-navy-900"><Link href={`/universities/${u.slug}`} className="hover:underline">{u.name}</Link></h3>
                <p className="text-sm text-slate-600">{u.city} · {u.type}</p>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">{u.about}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <GuidanceCTA context={`study in ${c.name}`} />
      <div className="mt-12"><WhatsAppCTA context={`study in ${c.name}`} /></div>
    </div>
  );
}

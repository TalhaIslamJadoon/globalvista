import type { Metadata } from "next";
import Link from "next/link";
import { coverage, institutions, programmes, SUBJECT_TAXONOMY } from "@/lib/education";
import { countries } from "@/lib/data/countries";
import { CoverageNote } from "@/components/Education";
import { Breadcrumbs, PageHeader, ScholarshipCard } from "@/components/ui";
import { scholarships } from "@/lib/data/scholarships";
export const metadata: Metadata = { title: "Global Education Database", description: "Countries, institutions, campuses and programmes with official sources, verification status and honest coverage labels.", alternates: { canonical: "/education" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Education" }]} />
      <PageHeader title="Global Education Database"
        intro="Country directory, institution directory and course catalogue — built progressively from official sources, never scraped into fake completeness." />
      <CoverageNote />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [`${coverage.countries}`, "Country profiles", "/countries"],
          [`${coverage.institutions}`, "Institutions", "/universities"],
          [`${coverage.programmes}`, "Programmes", "/courses"],
          [`${scholarships.length}`, "Scholarships", "/scholarships"],
        ].map(([n, label, href]) => (
          <Link key={label} href={href} className="card p-6 text-center transition hover:shadow-hover">
            <span className="block text-4xl font-bold text-navy-950">{n}</span>
            <span className="mt-1 block font-semibold text-global-blue">{label} →</span>
          </Link>
        ))}
      </div>
      <h2 className="t-h4 mt-12 text-navy-950">Browse by destination</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {countries.map((c) => (
          <Link key={c.slug} href={`/countries/${c.slug}`}
            className="min-h-[44px] rounded-full border border-line bg-white px-4 py-2 font-medium text-ink transition hover:border-global-blue hover:text-global-blue">
            {c.flag} {c.name}</Link>
        ))}
      </div>
      <h2 className="t-h4 mt-12 text-navy-950">Browse by subject</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {SUBJECT_TAXONOMY.map((s) => (
          <Link key={s.code} href={`/courses?q=${encodeURIComponent(s.name)}`}
            className="min-h-[44px] rounded-full bg-surface px-4 py-2 font-medium text-ink transition hover:bg-blue-50 hover:text-global-blue">
            {s.name}</Link>
        ))}
      </div>
      <h2 className="t-h4 mt-12 text-navy-950">Verified institutions</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {institutions.slice(0, 6).map((i) => (
          <article key={i.slug} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{i.category} · {i.ownership}</p>
            <h3 className="mt-1 font-bold text-navy-950"><Link href={`/universities/${i.slug}`} className="hover:text-global-blue">{i.name}</Link></h3>
            <p className="text-sm text-slate-600">{i.city}, {i.country}</p>
            <p className="mt-2 text-xs text-muted">✓ Official source confirmed · last checked {i.lastVerified}</p>
          </article>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/compare-institutions" className="btn-secondary">Compare institutions</Link>
        <Link href="/compare-programmes" className="btn-secondary">Compare programmes</Link>
        <Link href="/compare" className="btn-secondary">Compare countries</Link>
      </div>
      <h2 className="t-h4 mt-12 text-navy-950">Programmes with linked scholarships</h2>
      <div className="mt-4 grid gap-5 md:grid-cols-3">
        {scholarships.filter((s) => programmes.some((p) => p.scholarshipSlug === s.slug)).slice(0, 3)
          .map((s) => <ScholarshipCard key={s.slug} s={s} />)}
      </div>
    </div>
  );
}

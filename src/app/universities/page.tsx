import type { Metadata } from "next";
import Link from "next/link";
import { universities } from "@/lib/data/universities";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
import { SaveButton } from "@/components/SaveButton";

export const metadata: Metadata = {
  title: "Universities & Colleges",
  description: "Verified universities and colleges with official websites and known programmes. Coverage expands progressively.",
  alternates: { canonical: "/universities" },
};

export default function UniversitiesPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Universities" }]} />
      <PageHeader title="Universities & colleges"
        intro="Institutions verified through real student application pipelines, each with its official website. We list programmes only where we have verified context — otherwise the official site is the catalogue. Accreditation is never assumed from listing alone." />
      <div className="grid gap-4 sm:grid-cols-2">
        {universities.map((u) => (
          <article key={u.slug} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-600">{u.type}</p>
              <SaveButton kind="university" slug={u.slug} title={u.name} href={`/universities/${u.slug}`} />
            </div>
            <h2 className="mt-1 text-lg font-bold text-navy-900"><Link href={`/universities/${u.slug}`} className="hover:underline">{u.name}</Link></h2>
            <p className="text-sm text-slate-600">{u.city}, {u.country}</p>
            <p className="mt-2 line-clamp-3 text-sm text-slate-600">{u.about}</p>
            <Link href={`/universities/${u.slug}`} className="mt-3 inline-block text-sm font-semibold text-navy-700 hover:underline">Profile →</Link>
          </article>
        ))}
      </div>
      <div className="mt-12"><WhatsAppCTA context="universities" /></div>
    </div>
  );
}

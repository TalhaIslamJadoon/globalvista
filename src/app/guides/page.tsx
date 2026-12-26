import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/lib/data/guides";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";

export const metadata: Metadata = {
  title: "Guides & Articles",
  description: "Honest step-by-step guides: Erasmus Mundus, fully funded scholarships, studying in Italy, and avoiding consultancy scams.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Guides" }]} />
      <PageHeader title="Guides & articles"
        intro="Practical, honest guidance written from real application pipelines — no guarantees, no invented figures, official links throughout." />
      <div className="grid gap-4 sm:grid-cols-2">
        {guides.map((g) => (
          <article key={g.slug} className="card p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Guide · {g.readMinutes} min read · Updated {g.updated} · GlobalVista team</p>
            <h2 className="t-h4 mt-2 text-navy-950"><Link href={`/guides/${g.slug}`} className="hover:underline">{g.title}</Link></h2>
            <p className="mt-2 text-slate-600">{g.summary}</p>
            <Link href={`/guides/${g.slug}`} className="mt-3 inline-block font-semibold text-global-blue hover:underline">Read more →</Link>
          </article>
        ))}
      </div>
      <div className="mt-12"><WhatsAppCTA context="guides" /></div>
    </div>
  );
}

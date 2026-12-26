import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { campusBySlug, institutionBySlug, institutions, programmes, verificationLabel } from "@/lib/education";
import { Breadcrumbs, VerifiedLine } from "@/components/ui";

export function generateStaticParams() {
  return institutions.flatMap((i) => i.campuses.map((c) => ({ slug: i.slug, campus: c.slug })));
}
export async function generateMetadata({ params }: { params: Promise<{ campus: string }> }): Promise<Metadata> {
  const c = campusBySlug((await params).campus);
  return c ? { title: c.name, description: `Campus of ${c.institutionSlug} in ${c.city ?? c.country}.`, alternates: { canonical: `/universities/${c.institutionSlug}/campuses/${c.slug}` } } : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string; campus: string }> }) {
  const { slug, campus } = await params;
  const c = campusBySlug(campus);
  const inst = institutionBySlug(slug);
  if (!c || !inst) notFound();
  const progs = programmes.filter((p) => p.institutionSlug === slug);
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Universities", href: "/universities" }, { label: inst.name, href: `/universities/${slug}` }, { label: "Campus" }]} />
      <h1 className="t-h2 text-navy-950">{c.name}</h1>
      <p className="mt-2 text-slate-600">{c.type} campus · {c.city ?? "Location not confirmed"}, {c.country} · delivery: {c.deliveryModes.join(", ")}</p>
      <section className="card mt-8 max-w-3xl p-6">
        <h2 className="t-h5 text-navy-950">Location & contact</h2>
        <p className="mt-2 text-slate-700">
          {c.address ?? "Exact address not confirmed in our verified record — we never place a guessed pin on a map. Use the institution's official site for directions and contact details."}
        </p>
        <a href={inst.website} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4">Official institution website ↗</a>
        <p className="mt-4 text-sm text-muted">{verificationLabel(c.verificationStatus)} · last checked {c.lastChecked}</p>
        <VerifiedLine sourceUrl={c.sourceUrl} sourceLabel={inst.sourceLabel} lastVerified={c.lastChecked} />
      </section>
      <section className="card mt-6 max-w-3xl p-6">
        <h2 className="t-h5 text-navy-950">Programmes at this institution</h2>
        {progs.length ? (
          <ul className="mt-3 space-y-2">{progs.map((p) => (
            <li key={p.slug}><Link href={`/courses/${p.slug}`} className="font-medium text-global-blue hover:underline">{p.name}</Link></li>))}
          </ul>
        ) : <p className="mt-2 text-sm text-slate-600">No verified programme records yet — coverage in progress.</p>}
      </section>
    </div>
  );
}

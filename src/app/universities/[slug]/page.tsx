import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { universities, universityBySlug } from "@/lib/data/universities";
import { Breadcrumbs, VerifiedLine, WhatsAppCTA } from "@/components/ui";
import { SaveButton } from "@/components/SaveButton";
import { InstitutionExtras } from "@/components/Education";

export function generateStaticParams() { return universities.map((u) => ({ slug: u.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const u = universityBySlug((await params).slug);
  if (!u) return {};
  return {
    title: `${u.name} — ${u.city}, ${u.country}`,
    description: u.about.slice(0, 155),
    alternates: { canonical: `/universities/${u.slug}` },
  };
}

export default async function UniversityPage({ params }: { params: Promise<{ slug: string }> }) {
  const u = universityBySlug((await params).slug);
  if (!u) notFound();
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Universities", href: "/universities" }, { label: u.name }]} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-navy-600">{u.type}</p>
          <h1 className="mt-1 text-3xl font-extrabold text-navy-950 sm:text-4xl">{u.name}</h1>
          <p className="mt-2 text-slate-600">
            {u.city},{" "}
            {u.countrySlug ? <Link href={`/countries/${u.countrySlug}`} className="font-medium text-navy-700 hover:underline">{u.country}</Link> : u.country}
          </p>
        </div>
        <SaveButton kind="university" slug={u.slug} title={u.name} href={`/universities/${u.slug}`} />
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-xl font-bold text-navy-950">About</h2>
          <p className="mt-2 leading-relaxed text-slate-700">{u.about}</p>
          <h2 className="mt-6 text-xl font-bold text-navy-950">Programmes we have verified context for</h2>
          {u.knownProgrammes.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
              {u.knownProgrammes.map((p) => <li key={p}>{p}</li>)}
            </ul>
          ) : (
            <p className="mt-2 text-slate-700">Full programme catalogue, tuition and deadlines are listed on the official site linked here — we do not republish fee figures we cannot keep current.</p>
          )}
          <VerifiedLine sourceUrl={u.sourceUrl} sourceLabel={u.sourceLabel} lastVerified={u.lastVerified} />
        </section>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-950">Official website</h2>
          <a href={u.website} target="_blank" rel="noopener noreferrer"
            className="mt-3 block rounded-full bg-navy-800 px-6 py-3 text-center font-semibold text-white transition hover:bg-navy-700">
            Visit official site ↗
          </a>
          <Link href="/courses" className="mt-3 block rounded-full border border-navy-700 px-6 py-3 text-center font-semibold text-navy-800 hover:bg-slate-50">
            Browse courses
          </Link>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            Listing on GlobalVista is not an accreditation claim. Verify recognition with the
            country&apos;s official education authority before paying any fees.
          </p>
        </aside>
      </div>
      <InstitutionExtras slug={u.slug} />
      <div className="mt-12"><WhatsAppCTA context={u.name} /></div>
    </div>
  );
}

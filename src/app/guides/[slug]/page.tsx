import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides, guideBySlug } from "@/lib/data/guides";
import { Breadcrumbs, WhatsAppCTA } from "@/components/ui";
import { SaveButton } from "@/components/SaveButton";

export function generateStaticParams() { return guides.map((g) => ({ slug: g.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  return { title: g.title, description: g.summary, alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.summary } };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const others = guides.filter((x) => x.slug !== g.slug);
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Guides", href: "/guides" }, { label: g.title }]} />
      <article className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          Guide · {g.readMinutes} min read · Updated {g.updated} · GlobalVista team
        </p>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <h1 className="t-h1 text-navy-950">{g.title}</h1>
          <SaveButton kind="guide" slug={g.slug} title={g.title} href={`/guides/${g.slug}`} />
        </div>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">{g.summary}</p>
        {g.sections.map((sec) => (
          <section key={sec.heading} className="mt-8">
            <h2 className="t-h3 text-navy-950">{sec.heading}</h2>
            {sec.body.map((para, i) => (
              <p key={i} className="mt-3 leading-[1.75] text-slate-700">{para}</p>
            ))}
          </section>
        ))}
      </article>
      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="t-h4 text-navy-950">More guides</h2>
        <ul className="mt-3 space-y-2">
          {others.map((o) => (
            <li key={o.slug}><Link href={`/guides/${o.slug}`} className="font-medium text-global-blue hover:underline">{o.title} →</Link></li>
          ))}
        </ul>
      </section>
      <div className="mx-auto mt-12 max-w-3xl"><WhatsAppCTA context={g.title} /></div>
    </div>
  );
}

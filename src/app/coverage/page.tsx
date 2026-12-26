import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { coverageMatrix, sectorCounts, sectorCompleteness, SECTORS, SECTOR_TARGETS, totalRecords } from "@/lib/coverage";

export const metadata = {
  title: "Coverage — What GlobalVista Has Verified So Far",
  description: "Honest coverage matrix: verified records by country and sector, completeness against phase targets, and expansion priorities. We never claim worldwide completeness.",
  alternates: { canonical: "/coverage" },
};

export default function CoveragePage() {
  const rows = coverageMatrix();
  const counts = sectorCounts();
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Coverage" }]} />
      <PageHeader title="Our coverage, honestly"
        intro={`GlobalVista is a data platform: worldwide information systematically collected, verified, updated and used. Today that is ${totalRecords()} verified records across ${rows.length} countries — growing sector by sector. A zero means "not yet verified", never "does not exist".`} />
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SECTORS.map((s) => (
          <div key={s} className="card p-4">
            <p className="text-2xl font-extrabold text-navy-950">{counts[s]}</p>
            <p className="text-sm font-semibold text-ink">{s}</p>
            <p className="text-[13px] text-muted">{sectorCompleteness(s)}% of phase target ({SECTOR_TARGETS[s]})</p>
            <span className="mt-2 block h-2 overflow-hidden rounded-full bg-surface">
              <span className="block h-full rounded-full bg-global-blue" style={{ width: `${sectorCompleteness(s)}%` }} /></span>
          </div>
        ))}
      </section>
      <section className="card mt-8 overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-surface text-muted"><tr>
            {["Country", "Education", "Scholarships", "Jobs", "Visas", "Travel", "Business", "Volunteering"].map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>))}
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className="border-t border-line">
                <td className="px-4 py-2.5 font-medium text-navy-950">
                  <Link href={`/countries/${r.slug}`} className="hover:underline">{r.flag} {r.country}</Link></td>
                {[r.education, r.scholarships, r.jobs, r.visas, r.travel, r.business, r.volunteering].map((n, i) => (
                  <td key={i} className={`px-4 py-2.5 ${n === 0 ? "text-muted" : "font-semibold text-ink"}`}>{n === 0 ? "—" : n}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="mt-6 max-w-3xl leading-relaxed text-slate-700">
        Expansion priority follows demand and source availability: Italy, Germany, UK, Canada, Australia,
        Hungary, Korea, China, Japan, Türkiye, Malta and Cyprus first. Every record carries its official
        source, verified date and next recheck — see <Link href="/about/verification" className="font-semibold text-global-blue underline">how verification works</Link>.
      </p>
    </div>
  );
}

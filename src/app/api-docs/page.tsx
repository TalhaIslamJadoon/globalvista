import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/ui";

export const metadata = {
  title: "API & Integrations",
  description: "Planned GlobalVista public API endpoints, RSS feed of newly opened opportunities, and official portal integrations. The dataset is the product; the website is one surface.",
  alternates: { canonical: "/api-docs" },
};

const ENDPOINTS: [string, string][] = [
  ["GET /api/v1/scholarships", "Search scholarships with lifecycle, funding, level and destination filters"],
  ["GET /api/v1/scholarships/{slug}", "Scholarship detail with coverage, eligibility, source and verified date"],
  ["GET /api/v1/institutions", "Institution search (Module 04 taxonomy)"],
  ["GET /api/v1/programmes", "Programme/offering search with intake lifecycle"],
  ["GET /api/v1/jobs", "Verified job search (Module 05)"],
  ["GET /api/v1/employers", "Employer directory"],
  ["GET /api/v1/immigration/{country}", "Country immigration hub (Module 06)"],
  ["GET /api/v1/visa-categories", "Visa categories by country and purpose"],
  ["POST /api/v1/visa-assessments", "Informational pathway assessment"],
  ["GET /api/v1/travel/destinations", "Destination guides"],
  ["GET /api/v1/accommodation", "Verified accommodation listings"],
  ["GET /api/v1/coverage", "Coverage matrix and data-quality metrics"],
  ["GET /feed.xml", "RSS: newly opened + closing-soon opportunities (live now)"],
];

export default function ApiDocsPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "API & integrations" }]} />
      <PageHeader title="API & integrations"
        intro="One verified dataset powers the website, matching, AI assistant, digest, alerts and — in the backend phase — a public API. The RSS feed below is live today; REST endpoints activate with the NestJS/PostgreSQL backend (schema already in the repo)." />
      <section className="card overflow-x-auto p-0">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-surface text-muted"><tr>
            <th scope="col" className="px-4 py-3 font-semibold">Endpoint</th>
            <th scope="col" className="px-4 py-3 font-semibold">Purpose</th>
            <th scope="col" className="px-4 py-3 font-semibold">Status</th></tr></thead>
          <tbody>
            {ENDPOINTS.map(([ep, purpose]) => (
              <tr key={ep} className="border-t border-line">
                <td className="px-4 py-2.5 font-mono text-[13px] text-navy-950">{ep}</td>
                <td className="px-4 py-2.5 text-slate-700">{purpose}</td>
                <td className="px-4 py-2.5 font-semibold">{ep.includes("feed") ? "Live" : "Backend phase"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card mt-6 p-6">
        <h2 className="t-h4 text-navy-950">Feeds & webhooks</h2>
        <p className="mt-2 leading-relaxed text-slate-700">
          Subscribe to <Link href="/feed.xml" className="font-semibold text-global-blue underline">/feed.xml</Link> for
          newly opened and closing-soon opportunities generated from the verified dataset.
          Webhooks for lifecycle events (opened / closing soon / closed) are documented for the backend phase.
          Official portals we integrate by linking (never scraping against terms): Erasmus Mundus catalogue,
          Commonwealth Scholarship Commission, Universitaly, Study in Korea, Campus China, Study in Japan,
          Stipendium Hungaricum, Türkiye Burslari, DAAD, USEFP, Nusuk, UN Careers, EURES.
        </p>
      </section>
    </div>
  );
}

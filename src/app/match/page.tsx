import type { Metadata } from "next";
import { MatchQuiz } from "@/components/Tools";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
export const metadata: Metadata = { title: "Match Me — Scholarship Matching Quiz", description: "Answer five questions and see verified scholarships ranked by transparent profile fit, with reasons and unknowns shown.", alternates: { canonical: "/match" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Match Me" }]} />
      <PageHeader title="Match Me"
        intro="Early version of GlobalVista matching: eligibility gate first, relevance ranking second, every result explained. A match is not a guarantee — the official provider decides." />
      <MatchQuiz />
      <div className="mt-12"><WhatsAppCTA context="scholarship matching" /></div>
    </div>
  );
}

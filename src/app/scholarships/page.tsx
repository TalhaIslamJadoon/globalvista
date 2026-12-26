import type { Metadata } from "next";
import { scholarships } from "@/lib/data/scholarships";
import { ScholarshipFinder } from "@/components/filters";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";

export const metadata: Metadata = {
  title: "Scholarships — Fully Funded & Government Scholarships",
  description: "Government, EU and need-based scholarships with coverage shown component by component, official application links and last-verified dates.",
  alternates: { canonical: "/scholarships" },
};

export default function ScholarshipsPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Scholarships" }]} />
      <PageHeader title="Scholarship finder"
        intro="Flagship government, European Union and need-based scholarships. Coverage is recorded component by component — tuition, stipend, accommodation, airfare, insurance — so 'fully funded' always means something checkable. Expired deadlines are flagged automatically." />
      <ScholarshipFinder items={scholarships} />
      <div className="mt-12"><WhatsAppCTA context="scholarships" /></div>
    </div>
  );
}

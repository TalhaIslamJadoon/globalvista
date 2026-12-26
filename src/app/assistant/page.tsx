import type { Metadata } from "next";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { Assistant } from "@/components/Assistant";

export const metadata = {
  title: "GlobalVista AI Assistant (Early Version)",
  description: "Ask about scholarships, universities, deadlines and visas. Answers come only from verified records with official sources — no invented facts.",
  alternates: { canonical: "/assistant" },
};

export default function AssistantPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "AI Assistant" }]} />
      <PageHeader title="GlobalVista AI Assistant"
        intro="Early version, grounded in our verified dataset: scholarships by country/level, universities, deadline queries, country comparison and visa basics — every answer with source links and verified dates. If we don't have verified data, it says so. A full LLM assistant grounded in this same dataset arrives with the backend phase." />
      <Assistant />
    </div>
  );
}

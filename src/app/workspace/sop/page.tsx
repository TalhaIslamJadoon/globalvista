import type { Metadata } from "next";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { SopBuilder } from "@/components/Workspace";

export const metadata = {
  title: "SOP / Motivation Outline Builder",
  description: "Answer guided questions and get a structured statement-of-purpose outline in your own words. We never fabricate qualifications or write your statement.",
  alternates: { canonical: "/workspace/sop" },
};

export default function SopPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Applications", href: "/workspace" }, { label: "SOP outline" }]} />
      <PageHeader title="SOP outline builder" intro="Questions in, structured outline out — in your words. Cover letters follow the same outline: who you are, why this opportunity, evidence, closing." />
      <SopBuilder />
    </div>
  );
}

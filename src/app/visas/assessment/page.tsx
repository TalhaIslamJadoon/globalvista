import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
import { VisaAssessment } from "@/components/VisaTools";

export const metadata: Metadata = {
  title: "Visa Assessment — Preliminary Requirements",
  description: "Answer a few questions for a preliminary visa requirements report with official authority links. Informational only — not legal advice, no guarantee.",
  alternates: { canonical: "/visas/assessment" },
};

export default function VisaAssessmentPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Visas", href: "/visas" }, { label: "Assessment" }]} />
      <PageHeader title="Visa assessment"
        intro="A preliminary requirements report from your answers, with the official authority link for your destination. This is general information, not legal advice or representation — only the destination government decides your case, and no agent can guarantee approval." />
      <VisaAssessment />
      <p className="mt-8 text-slate-700">Next: <Link href="/visas/relocation" className="font-semibold text-global-blue underline">relocation checklist</Link> • <Link href="/stay-safe" className="font-semibold text-global-blue underline">stay safe from visa scams</Link></p>
      <div className="mt-10"><WhatsAppCTA context="visa assessment" /></div>
    </div>
  );
}

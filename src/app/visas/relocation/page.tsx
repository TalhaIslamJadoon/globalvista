import type { Metadata } from "next";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
import { RelocationChecklist } from "@/components/VisaTools";

export const metadata: Metadata = {
  title: "Relocation Checklist — Moving Abroad",
  description: "A practical relocation checklist: visa, accommodation, insurance, banking, registration and first-week essentials.",
  alternates: { canonical: "/visas/relocation" },
};

export default function RelocationPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Visas", href: "/visas" }, { label: "Relocation" }]} />
      <PageHeader title="Relocation checklist"
        intro="Everything to arrange before and just after you move — for study, work or family routes. Tick items off; progress saves on this device." />
      <RelocationChecklist />
      <div className="mt-10"><WhatsAppCTA context="relocation" /></div>
    </div>
  );
}

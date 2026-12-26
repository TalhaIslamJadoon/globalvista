import type { Metadata } from "next";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
import { ProgrammeList } from "@/components/Centres";

export const metadata: Metadata = {
  title: "Volunteering, Fellowships & Exchange",
  description: "Verified volunteering, fellowship and exchange programmes — UN Volunteers, European Solidarity Corps, AIESEC, Chevening, Commonwealth Youth — with eligibility, funding and official links.",
  alternates: { canonical: "/volunteering" },
};

export default function VolunteeringPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Volunteering & fellowships" }]} />
      <PageHeader title="Volunteering, fellowships & exchange"
        intro="Real programmes with official links, eligibility, funding and lifecycle status from our verified dataset. Funding is stated exactly as the provider publishes it — unpaid volunteering is labelled unpaid, never dressed up as a scholarship." />
      <ProgrammeList />
      <div className="mt-12"><WhatsAppCTA context="volunteering and fellowships" /></div>
    </div>
  );
}

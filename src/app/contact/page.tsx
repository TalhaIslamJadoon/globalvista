import type { Metadata } from "next";
import { ContactForm } from "@/components/Legal";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Contact GlobalVista", description: "Contact GlobalVista on WhatsApp +92 309 9201051 for study guidance, corrections and partnerships.", alternates: { canonical: "/contact" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Contact" }]} />
      <PageHeader title="Contact us" intro="WhatsApp is fastest. Study guidance is Rs 25,000 per student, stated upfront, no guarantee." />
      <ContactForm />
    </div>
  );
}

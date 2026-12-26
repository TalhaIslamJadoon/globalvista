import type { Metadata } from "next";
import { ContactForm } from "@/components/Legal";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = {
  title: "Book a Free Guidance Call",
  description: "Book a free GlobalVista guidance call on WhatsApp. No fake calendar availability — tell us your preferred time.",
  alternates: { canonical: "/book-guidance" },
};
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Book free guidance call" }]} />
      <PageHeader title="Book a free guidance call"
        intro="Tell us your goal and preferred time on WhatsApp and we will confirm. We do not show fake calendar slots. Full application support, if you choose it, is Rs 25,000 per student with no guarantee." />
      <ContactForm />
    </div>
  );
}

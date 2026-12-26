import type { Metadata } from "next";
import { HelpCentre } from "@/components/Legal";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Help Centre & FAQs", description: "Answers about accounts preview, matching, deadlines, currency conversion and saved items.", alternates: { canonical: "/help" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Help centre" }]} />
      <PageHeader title="Help centre" intro="Plain answers, no consultancy speak." />
      <HelpCentre />
    </div>
  );
}

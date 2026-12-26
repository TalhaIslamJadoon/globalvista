import type { Metadata } from "next";
import { NewlyOpened } from "@/components/NewlyOpened";
import { Breadcrumbs, PageHeader } from "@/components/ui";
const month = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
export const metadata: Metadata = {
  title: `New University Admissions Open — ${month}`,
  description: "Programme intakes that opened in the last 30 days, with opened date, deadline, days remaining and official sources.",
  alternates: { canonical: "/admissions/new" },
};
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Education", href: "/education" }, { label: "New admissions" }]} />
      <PageHeader title={`New admissions opened — ${month}`}
        intro="Intakes that transitioned to Open in the last 30 days, newest first. Every entry is source-verified; unknown admissions status is never shown as open." />
      <NewlyOpened kind="admissions" />
    </div>
  );
}

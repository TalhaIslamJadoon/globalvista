import type { Metadata } from "next";
import { NewlyOpened } from "@/components/NewlyOpened";
import { Breadcrumbs, PageHeader } from "@/components/ui";
const month = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
export const metadata: Metadata = {
  title: `New Scholarships Open — ${month}`,
  description: "Scholarships that opened in the last 30 days, with deadlines, coverage and official application links.",
  alternates: { canonical: "/scholarships/new" },
};
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Scholarships", href: "/scholarships" }, { label: "Newly opened" }]} />
      <PageHeader title={`New scholarships opened — ${month}`}
        intro="Scholarship cycles that opened in the last 30 days, newest first — detected by the source monitor and published only after human review." />
      <NewlyOpened kind="scholarships" />
    </div>
  );
}

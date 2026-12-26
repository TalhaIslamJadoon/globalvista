import type { Metadata } from "next";
import { CompareProgrammes } from "@/components/Education";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Compare Programmes", description: "Compare up to 4 programmes on level, subject, duration, language, tuition state and linked scholarships.", alternates: { canonical: "/compare-programmes" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Education", href: "/education" }, { label: "Compare programmes" }]} />
      <PageHeader title="Compare programmes" intro="Fees normalized only when comparable, with dated rates and the original amount first." />
      <CompareProgrammes />
    </div>
  );
}

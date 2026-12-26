import type { Metadata } from "next";
import { CompareInstitutions, CoverageNote } from "@/components/Education";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Compare Institutions", description: "Compare up to 4 universities and colleges on category, ownership, recognition status, campuses, programmes and verification.", alternates: { canonical: "/compare-institutions" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Education", href: "/education" }, { label: "Compare institutions" }]} />
      <PageHeader title="Compare institutions" intro="Consistent attributes, unavailable data labelled. Recognition is never implied from listing." />
      <div className="mb-6"><CoverageNote /></div>
      <CompareInstitutions />
    </div>
  );
}

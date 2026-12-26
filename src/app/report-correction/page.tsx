import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportCorrection } from "@/components/Education";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Report a Correction", description: "Tell us which field is wrong, suggest the correction and attach official evidence. Disputed claims are suppressed until resolved.", alternates: { canonical: "/report-correction" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Report a correction" }]} />
      <PageHeader title="Report a correction"
        intro="User-submitted information is a lead, never verified fact — every correction is reviewed against official evidence before anything changes." />
      <div className="max-w-2xl">
        <Suspense fallback={null}><ReportCorrection /></Suspense>
      </div>
    </div>
  );
}

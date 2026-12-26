import type { Metadata } from "next";
import { CostEstimator } from "@/components/Tools";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Study Cost Estimator", description: "Honest living-cost range estimates by destination, level and duration — in official currency and your local currency, labelled as estimates.", alternates: { canonical: "/tools/cost-estimator" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Tools" }, { label: "Cost estimator" }]} />
      <PageHeader title="Study cost estimator"
        intro="Range estimates from seeded living-cost data. Where our verified data is too thin, we say so instead of inventing a number." />
      <CostEstimator />
    </div>
  );
}

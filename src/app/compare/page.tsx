import type { Metadata } from "next";
import { CompareCountries } from "@/components/Tools";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Compare Countries", description: "Compare 2–3 study destinations side by side: language, currency, education and immigration overviews, real GlobalVista counts and official links.", alternates: { canonical: "/compare" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Compare countries" }]} />
      <PageHeader title="Compare countries"
        intro="Side-by-side destination comparison from verified seed data. Missing data is shown as missing — never inferred." />
      <CompareCountries />
    </div>
  );
}

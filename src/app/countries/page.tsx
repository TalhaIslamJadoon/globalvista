import type { Metadata } from "next";
import { countries } from "@/lib/data/countries";
import { CountryFinder } from "@/components/filters";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";

export const metadata: Metadata = {
  title: "Countries — Study, Work & Visa Guides",
  description: "Country profiles with education and immigration overviews, living-cost notes and official government links.",
  alternates: { canonical: "/countries" },
};

export default function CountriesPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Countries" }]} />
      <PageHeader title="Explore countries"
        intro="Education systems, immigration routes and official government links for each destination. Coverage expands progressively — every profile shows its source and last-verified date." />
      <CountryFinder items={countries} />
      <div className="mt-12"><WhatsAppCTA context="countries" /></div>
    </div>
  );
}

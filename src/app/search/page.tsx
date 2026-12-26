import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";
import { Breadcrumbs, PageHeader, SkeletonCard } from "@/components/ui";

export const metadata: Metadata = {
  title: "Search",
  description: "Search countries, scholarships, universities, courses and guides on GlobalVista.",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Search" }]} />
      <PageHeader title="Search GlobalVista"
        intro="One search across countries, scholarships, universities, courses and guides. Press / anywhere on this page to jump to the search box." />
      <Suspense fallback={<div className="grid gap-4 sm:grid-cols-2"><SkeletonCard /><SkeletonCard /></div>}>
        <SearchClient />
      </Suspense>
    </div>
  );
}

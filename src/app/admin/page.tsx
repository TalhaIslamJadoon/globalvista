import type { Metadata } from "next";
import { AdminConsole } from "@/components/Admin";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Admin Preview — Data & Auto-Update Centre", robots: { index: false, follow: false } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Admin preview" }]} />
      <PageHeader title="Admin — data health & auto-update"
        intro="Seed-data overview, source registry, review queue, import centre and the Auto-Update Centre. Preview only until the backend phase." />
      <AdminConsole />
    </div>
  );
}

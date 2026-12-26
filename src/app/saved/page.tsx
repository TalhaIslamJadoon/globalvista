import type { Metadata } from "next";
import { SavedClient } from "@/components/SavedClient";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "Saved opportunities", description: "Your saved scholarships, courses and universities with collections, notes, statuses and deadline tracking.", alternates: { canonical: "/saved" }, robots: { index: false } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Saved opportunities" }]} />
      <PageHeader title="Saved opportunities"
        intro="Organize what you are tracking: collections, private notes, personal statuses and reminders. Private by default — never shown to providers." />
      <SavedClient />
    </div>
  );
}

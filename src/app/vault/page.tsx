import type { Metadata } from "next";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { Vault } from "@/components/Vault";

export const metadata: Metadata = {
  title: "Document Vault & Scanner",
  description: "Store passport, transcripts, CV and certificates on your own device with expiry alerts and a readiness checklist. Preview: files never leave your device.",
  alternates: { canonical: "/vault" },
};

export default function VaultPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Document vault" }]} />
      <PageHeader title="Document vault & scanner"
        intro="Your documents, under your control. In this preview files are stored only in your browser (IndexedDB) and never uploaded. Automatic scanning/OCR activates with the backend — until then you confirm type and expiry yourself; we never fake extracted data." />
      <Vault />
    </div>
  );
}

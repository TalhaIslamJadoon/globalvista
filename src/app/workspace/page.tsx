import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { ApplicationTracker } from "@/components/Workspace";

export const metadata: Metadata = {
  title: "Application Workspace & Tracker",
  description: "Track scholarship, admission and job applications with stage pipeline, deadlines, document checklists and notes — stored on your device.",
  alternates: { canonical: "/workspace" },
};

export default function WorkspacePage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Applications" }]} />
      <PageHeader title="Application workspace"
        intro="One tracker for every application: stage pipeline, deadlines, per-application document checklist and notes. Preparation tools build only from your own profile and words." />
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/workspace/cv" className="btn-secondary">CV builder</Link>
        <Link href="/workspace/sop" className="btn-secondary">SOP outline builder</Link>
        <Link href="/vault" className="btn-secondary">Document vault</Link>
        <Link href="/saved" className="btn-secondary">Saved opportunities</Link>
      </div>
      <ApplicationTracker />
    </div>
  );
}

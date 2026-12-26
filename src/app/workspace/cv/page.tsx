import type { Metadata } from "next";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { CvBuilder } from "@/components/Workspace";

export const metadata: { title: string; description: string; alternates: { canonical: string } } = {
  title: "CV Builder",
  description: "Build a truthful CV from your GlobalVista profile — printable and downloadable. Nothing invented.",
  alternates: { canonical: "/workspace/cv" },
};

export default function CvPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Applications", href: "/workspace" }, { label: "CV builder" }]} />
      <PageHeader title="CV builder" intro="Profile-driven and truthful: only what you saved, ready to edit, download or print." />
      <CvBuilder />
    </div>
  );
}

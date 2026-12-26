import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
import { EmployerDirectory } from "@/components/Jobs";

export const metadata: Metadata = {
  title: "Employer Directory — Verified Careers Portals",
  description: "Verified employer and public-sector careers portals with official links and sponsorship notes. Employer verification is distinct from job-content verification.",
  alternates: { canonical: "/jobs/employers" },
};

export default function EmployersPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Jobs", href: "/jobs" }, { label: "Employers" }]} />
      <PageHeader title="Employer directory"
        intro="Only verifiable employer and programme entries with official careers links. Employer verification (who they are) is distinct from job-content verification (what a vacancy states). Are you an employer? Submit through the organization portal — nothing publishes without verification." />
      <EmployerDirectory />
      <p className="mt-8 text-slate-700">Employers: <Link href="/organizations" className="font-semibold text-global-blue underline">register & submit listings for verification</Link>.</p>
      <div className="mt-10"><WhatsAppCTA context="employers" /></div>
    </div>
  );
}

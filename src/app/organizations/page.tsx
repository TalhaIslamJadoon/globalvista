import type { Metadata } from "next";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { OrgPortal } from "@/components/Community";

export const metadata = {
  title: "Organization Portal",
  description: "Universities, employers and providers: register and submit programmes, scholarships, jobs or packages for verification. Nothing publishes without review.",
  alternates: { canonical: "/organizations" },
};

export default function OrganizationsPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Organizations" }]} />
      <PageHeader title="Organization portal"
        intro="Universities, employers, scholarship and service providers submit listings here. Identity and official source are verified by an editor before anything publishes — paid placement, when it launches, will always be labelled and never changes organic ranking." />
      <OrgPortal />
    </div>
  );
}

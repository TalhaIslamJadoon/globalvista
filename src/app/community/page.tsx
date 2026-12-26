import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { CommunityHub, MentorshipForm } from "@/components/Community";

export const metadata = {
  title: "Community & Mentorship",
  description: "Country, university and scholarship groups with Q&A and mentorship interest. No fake members or posts — community rules and reporting built in.",
  alternates: { canonical: "/community" },
};

export default function CommunityPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Community" }]} />
      <PageHeader title="Community & mentorship"
        intro="Peer learning with guardrails: be kind, share sources, no agent advertising, no guaranteed-visa claims, no personal documents in posts. Report anything suspicious — moderation reviews every report." />
      <div className="space-y-6">
        <CommunityHub />
        <MentorshipForm />
      </div>
      <p className="mt-6 text-sm text-muted">Preview: posts are stored on this device. Public community launches with accounts + moderation capacity. See <Link href="/stay-safe" className="font-semibold text-global-blue underline">stay safe</Link>.</p>
    </div>
  );
}

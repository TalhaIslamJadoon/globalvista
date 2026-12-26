import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/ui";

export const metadata = {
  title: "Policy Centre & Ethical Monetisation",
  description: "GlobalVista policies: terms, privacy, cookies, disclaimer, accessibility, acceptable use, and ethical monetisation — sponsored content always labelled, ranking never secretly sold.",
  alternates: { canonical: "/policies" },
};

const POLICIES: [string, string, string][] = [
  ["Terms of Service", "/terms", "v1.0 — 26 Dec 2026"],
  ["Privacy Policy", "/privacy", "v1.0 — 26 Dec 2026"],
  ["Cookie Policy", "/cookies", "v1.0 — essential only by default"],
  ["Disclaimer", "/disclaimer", "No guarantees; official fees are the user's"],
  ["Accessibility Statement", "/accessibility", "WCAG-minded, 44px targets, RTL locales"],
  ["How Verification Works", "/about/verification", "Collect → verify → update → use"],
  ["Stay Safe (scam protection)", "/stay-safe", "Never pay for a job or guaranteed visa"],
  ["Coverage", "/coverage", "Honest verified-record counts"],
];

export default function PoliciesPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Policies" }]} />
      <PageHeader title="Policy centre"
        intro="Every policy in one place, versioned. Information on GlobalVista is free; optional guidance is priced upfront (Rs 25,000/student) with no outcome guarantees." />
      <section className="grid gap-4 md:grid-cols-2">
        {POLICIES.map(([title, href, note]) => (
          <Link key={href} href={href} className="card block p-5 transition hover:border-global-blue">
            <h2 className="font-bold text-navy-950">{title}</h2>
            <p className="mt-1 text-sm text-muted">{note}</p>
          </Link>
        ))}
      </section>
      <section className="card mt-8 p-6">
        <h2 className="t-h4 text-navy-950">Ethical monetisation</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
          <li>Core information is free. Optional human guidance is a fixed, stated price — no hidden consultancy charges.</li>
          <li>Sponsored or paid placement, when it launches, is always labelled &ldquo;Sponsored&rdquo; and never changes organic ranking, matching scores or verification status.</li>
          <li>No secret ranking manipulation, no fake listings, no selling user data, no dark patterns or popunders.</li>
          <li>Advertising (e.g. AdSense) only after content depth and approval — never on thin pages.</li>
          <li>Acceptable use: no fake listings, no guaranteed-visa/job marketing, no harvesting other users&apos; data, no impersonation. Violations are removed and reported.</li>
        </ul>
      </section>
    </div>
  );
}

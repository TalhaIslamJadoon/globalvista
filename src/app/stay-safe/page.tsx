import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
export const metadata: Metadata = {
  title: "Stay Safe — Verify Agents, Scholarships & Job Offers",
  description: "Red flags for study-abroad and job scams, how to verify an agent or offer, and official verification links.",
  alternates: { canonical: "/stay-safe" },
};
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Stay safe" }]} />
      <PageHeader title="Stay safe: trust is the brand"
        intro="No one can guarantee admission, a scholarship, a job or a visa. Here is how to verify before you pay anyone anything." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="t-h5 text-navy-950">🚩 Red flags — walk away</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-slate-700">
            <li>Fee demanded for a “guaranteed” visa, admission or scholarship.</li>
            <li>Payment to a personal bank account / Easypaisa / JazzCash with no invoice.</li>
            <li>No official link — only screenshots, WhatsApp forwards or a Facebook page.</li>
            <li>Pressure: “pay today, seats finishing” with no written terms or refund policy.</li>
            <li>Job offer with a joining/placement fee, or salary far above market with no interview.</li>
            <li>Agent keeps your original passport/documents as “security”.</li>
            <li>Fake university, fake accreditation, or a degree with no study.</li>
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="t-h5 text-navy-950">✓ Verify in 10 minutes</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-slate-700">
            <li>Find the programme on the institution&apos;s <strong>official website</strong> (type the domain yourself).</li>
            <li>Check the scholarship on the <strong>government/provider portal</strong> — every GlobalVista record links there.</li>
            <li>Confirm recognition with the country&apos;s official regulator; listing ≠ accreditation.</li>
            <li>Pay fees only to the institution/provider account named on the official page; keep receipts.</li>
            <li>Get the service, total cost and refund terms <strong>in writing</strong> before paying any consultant.</li>
            <li>Cross-check deadlines: expired = closed, whatever an agent says.</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/about/verification" className="btn-secondary">How GlobalVista verifies</Link>
            <Link href="/guides/avoiding-consultancy-scams" className="btn-secondary">Scam-avoidance guide</Link>
            <Link href="/report-correction" className="btn-secondary">Report wrong information</Link>
          </div>
        </section>
      </div>
      <div className="mt-12"><WhatsAppCTA context="verifying an offer" /></div>
    </div>
  );
}

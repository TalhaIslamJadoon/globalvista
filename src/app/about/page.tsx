import type { Metadata } from "next";
import Link from "next/link";
import { coverage } from "@/lib/education";
import { scholarships } from "@/lib/data/scholarships";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";
export const metadata: Metadata = { title: "About GlobalVista", description: "GlobalVista is a free gateway to global opportunities: verified countries, institutions, programmes and scholarships with official sources.", alternates: { canonical: "/about" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "About" }]} />
      <PageHeader title="About GlobalVista"
        intro="Your Gateway to Global Opportunities. GlobalVista brings study, scholarships, careers, visas, travel, business, volunteering and Hajj & Umrah information into one platform — free to browse, with official sources on every record." />
      <div className="max-w-3xl space-y-10">
        <section id="how">
          <h2 className="t-h4 text-navy-950">How it works</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-slate-700">
            <li><strong>Explore the world</strong> — countries, institutions, programmes and scholarships, each with source and last-checked date.</li>
            <li><strong>Create your profile</strong> — goals, education, skills and preferences in a guided, resumable onboarding.</li>
            <li><strong>Find your matches</strong> — transparent matching: eligibility gate first, relevance second, unknowns stay unknown.</li>
            <li><strong>Prepare your future</strong> — save, organize, track deadlines and apply on official provider sites.</li>
          </ol>
          <p className="mt-3 text-slate-700">
            Current verified coverage: {coverage.countries} country profiles, {coverage.institutions} institutions,
            {" "}{coverage.programmes} programmes and {scholarships.length} scholarships — growing progressively.
            We never claim worldwide completeness.
          </p>
        </section>
        <section>
          <h2 className="t-h4 text-navy-950">What GlobalVista is not</h2>
          <p className="mt-3 text-slate-700">
            We are not an admission, employment or visa guarantor, and we do not certify accreditation.
            Official third-party fees (tuition, application, examination, visa, translation, medical, courier)
            remain payable by you where they apply. Optional personal guidance is a separate, clearly priced
            service — Rs 25,000 per student for study guidance, stated upfront, with no guarantee attached.
          </p>
        </section>
        <section id="partners">
          <h2 className="t-h4 text-navy-950">Partners</h2>
          <p className="mt-3 text-slate-700">
            No partner logos are displayed until a real partnership exists. Institutions and providers who want
            their official information verified can reach us on WhatsApp.
          </p>
        </section>
        <section id="faq">
          <h2 className="t-h4 text-navy-950">FAQs</h2>
          <p className="mt-3 text-slate-700">See the <Link href="/help" className="font-semibold text-global-blue hover:underline">help centre</Link> for accounts, matching, deadlines, currency conversion and saved items.</p>
        </section>
        <section id="privacy">
          <h2 className="t-h4 text-navy-950">Privacy</h2>
          <p className="mt-3 text-slate-700">Read the <Link href="/privacy" className="font-semibold text-global-blue hover:underline">Privacy Policy</Link>. In short: geo is used only for currency/language defaults, no tracking, preview accounts live on your device.</p>
        </section>
        <section id="terms">
          <h2 className="t-h4 text-navy-950">Terms</h2>
          <p className="mt-3 text-slate-700">Read the <Link href="/terms" className="font-semibold text-global-blue hover:underline">Terms of Service</Link> and <Link href="/disclaimer" className="font-semibold text-global-blue hover:underline">Disclaimer</Link>.</p>
        </section>
        <section id="accessibility">
          <h2 className="t-h4 text-navy-950">Accessibility</h2>
          <p className="mt-3 text-slate-700">Read our <Link href="/accessibility" className="font-semibold text-global-blue hover:underline">Accessibility statement</Link>.</p>
        </section>
        <p className="text-sm text-muted">GlobalVista is developed by Future AI Technologies.</p>
      </div>
      <div className="mt-12"><WhatsAppCTA context="GlobalVista" /></div>
    </div>
  );
}

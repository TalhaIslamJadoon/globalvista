import type { Metadata } from "next";
import Link from "next/link";
import { SOURCE_PRIORITY, VERIFICATION_STATUSES, verificationLabel } from "@/lib/education";
import { Breadcrumbs, PageHeader } from "@/components/ui";
export const metadata: Metadata = { title: "How Verification Works", description: "Source priority, verification statuses, review cadence, currency conversion and correction process behind every GlobalVista record.", alternates: { canonical: "/about/verification" } };
export default function Page() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "About", href: "/about" }, { label: "How verification works" }]} />
      <PageHeader title="How verification works"
        intro="Every published record carries an official source link, a last-verified date and a plain-language verification status. If we cannot verify it, we label it — we never invent it." />
      <div className="max-w-3xl space-y-10">
        <section>
          <h2 className="t-h4 text-navy-950">Source priority</h2>
          <ol className="mt-3 space-y-2 text-slate-700">
            {SOURCE_PRIORITY.map((s) => <li key={s.class}><strong>Class {s.class}:</strong> {s.label}</li>)}
          </ol>
          <p className="mt-3 text-slate-700">Official institution and government sources always take precedence over aggregators. Community submissions are leads, never verified fact.</p>
        </section>
        <section>
          <h2 className="t-h4 text-navy-950">Verification statuses</h2>
          <ul className="mt-3 space-y-1.5 text-slate-700">
            {VERIFICATION_STATUSES.map((s) => <li key={s}><strong>{verificationLabel(s)}</strong></li>)}
          </ul>
          <p className="mt-3 text-slate-700">
            Expired deadlines are computed from the real date and flagged expired — never shown as current.
            Disputed claims are suppressed until resolved. Recognition/accreditation is shown only with the
            accrediting body, jurisdiction and evidence; otherwise it reads “Recognition not confirmed”.
          </p>
        </section>
        <section>
          <h2 className="t-h4 text-navy-950">Review cadence</h2>
          <p className="mt-3 text-slate-700">
            Fees and deadlines are rechecked before each intake and at least every 90 days while active.
            Institution identity and recognition are rechecked on a scheduled cycle and after regulator alerts.
            Stable country reference fields are reviewed annually or on official change.
          </p>
        </section>
        <section>
          <h2 className="t-h4 text-navy-950">Currency conversion</h2>
          <p className="mt-3 text-slate-700">
            Money always shows the original/official currency first, then an approximate conversion into your
            local currency labelled “approx.” with the rate date. Your country is detected from Cloudflare&apos;s
            country header (or a one-time IP lookup if absent) solely to pick currency and language defaults —
            no tracking, and you can override the currency anytime in the header or footer. Conversions are
            estimates, never official figures.
          </p>
        </section>
        <section>
          <h2 className="t-h4 text-navy-950">Report an error</h2>
          <p className="mt-3 text-slate-700">
            Found something wrong? <Link href="/report-correction" className="font-semibold text-global-blue hover:underline">Report a correction</Link> with
            official evidence, or message us on{" "}
            <a href="https://wa.me/923099201051?text=Assalam%20o%20Alaikum%2C%20I%20found%20an%20error%20on%20GlobalVista." target="_blank" rel="noopener noreferrer" className="font-semibold text-global-blue hover:underline">WhatsApp +92 309 9201051</a>.
            Corrections enter a review queue; disputed fields are suppressed until resolved.
          </p>
        </section>
      </div>
    </div>
  );
}

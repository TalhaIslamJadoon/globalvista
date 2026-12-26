import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
export const metadata: Metadata = { title: "Cookie Policy", alternates: { canonical: "/cookies" } };
export default function Page() {
  return <LegalPage title="Cookie Policy" updated="26 December 2026" sections={[
    { heading: "Essential only, by default", body: [
      "GlobalVista uses only essential cookies and browser storage: your currency and language choices, cookie-consent acknowledgement, saved opportunities, and your local-first preview account/profile. These are required for the features you use.",
      "No advertising cookies, cross-site trackers or third-party analytics are installed in Phase 1. Exchange-rate and IP-country lookups are used only to display local currency; they do not build a profile of you.",
    ]},
    { heading: "Managing storage", body: [
      "Clearing your browser storage removes your preview account, saved items and preferences from that device. Export your data first from Profile → Privacy & consent if you want a copy.",
    ]},
  ]} />;
}

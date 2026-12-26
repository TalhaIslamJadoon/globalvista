import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
export const metadata: Metadata = { title: "Disclaimer", alternates: { canonical: "/disclaimer" } };
export default function Page() {
  return <LegalPage title="Disclaimer" updated="26 December 2026" sections={[
    { heading: "Information, not advice or guarantee", body: [
      "GlobalVista content is general information with official sources and last-verified dates. It is not legal, immigration, financial or investment advice, and it guarantees nothing: not admission, not scholarship award, not employment, not visa approval, not accreditation.",
    ]},
    { heading: "Fees and conversions", body: [
      "Official fees belong to the provider and remain your responsibility. Converted currency figures are approximate estimates at the rate date shown; the original-currency amount is the authoritative one. A missing fee means 'not published/confirmed' — never free.",
    ]},
    { heading: "Coverage", body: [
      "Coverage is progressive and labelled honestly. 'Not listed' never means 'does not exist'. Confirm every material fact on the official source before paying or applying.",
    ]},
  ]} />;
}

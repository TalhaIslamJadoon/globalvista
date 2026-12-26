import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };
export default function Page() {
  return <LegalPage title="Terms of Service" updated="26 December 2026" sections={[
    { heading: "Free information service", body: [
      "GlobalVista provides free public information about countries, institutions, programmes, scholarships and related opportunities. Browsing, search and guides are free. Official third-party fees — tuition, application, examination, visa, translation, medical, courier and similar — remain payable by you where they apply.",
    ]},
    { heading: "No guarantees", body: [
      "GlobalVista does not guarantee admission, scholarship selection, employment, visa approval or accreditation of any institution. Decisions belong to governments, institutions and providers. Match scores are profile-fit indicators, never probabilities.",
    ]},
    { heading: "Accuracy and official sources", body: [
      "Every record shows its official source and last-verified date. Information can change; always confirm fees, deadlines and eligibility on the official provider page before acting. Report errors through the correction page.",
    ]},
    { heading: "Optional guidance service", body: [
      "Personal study guidance is an optional service priced at Rs 25,000 per student, stated upfront before any work begins, with no outcome guarantee. You are never required to buy guidance to access public information.",
    ]},
    { heading: "Acceptable use", body: [
      "Do not misuse the platform, submit false corrections, or attempt to access other users' data. Preview accounts are stored on your own device; you are responsible for that device's security.",
    ]},
  ]} />;
}

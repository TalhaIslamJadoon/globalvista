import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
export const metadata: Metadata = { title: "Accessibility Statement", alternates: { canonical: "/accessibility" } };
export default function Page() {
  return <LegalPage title="Accessibility Statement" updated="26 December 2026" sections={[
    { heading: "Our target", body: [
      "GlobalVista targets WCAG 2.2 AA: semantic landmarks, skip-to-content, visible focus rings, labelled inputs with announced errors, status shown with text and icons (never colour alone), touch targets of at least 44px, and respect for prefers-reduced-motion.",
    ]},
    { heading: "Known limitations", body: [
      "Urdu support currently covers key interface strings (navigation, hero, calls to action) with right-to-left handling; content records remain in English. Full localisation is a later phase.",
    ]},
    { heading: "Feedback", body: [
      "If any page is hard to use with your assistive technology, tell us on WhatsApp +92 309 9201051 and we will fix it or provide the information another way.",
    ]},
  ]} />;
}

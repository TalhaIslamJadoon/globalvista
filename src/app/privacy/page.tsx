import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };
export default function Page() {
  return <LegalPage title="Privacy Policy" updated="26 December 2026" sections={[
    { heading: "What we collect in preview", body: [
      "GlobalVista Phase 1 runs local-first: your preview account, profile, saved items, collections, alerts and activity are stored only in your browser on this device. Nothing is sent to a GlobalVista server because the account backend has not launched yet.",
      "Your password is stored only as a salted SHA-256 hash on your device — never in plaintext. When accounts launch, passwords will be hashed with Argon2id and sessions will use secure HttpOnly cookies.",
    ]},
    { heading: "Location and currency", body: [
      "Your visitor country (from Cloudflare's country header, or a one-time IP lookup if that header is absent) is used only to choose currency and language defaults. It is not used for tracking or advertising, and you can override the currency at any time.",
    ]},
    { heading: "Cookies and analytics", body: [
      "Only essential storage is used: currency/language choice, cookie-consent acknowledgement, saved items and your preview profile. No third-party analytics or advertising trackers are installed. If analytics are enabled later, this policy will be updated first and consent requested where required.",
    ]},
    { heading: "What we never collect in onboarding", body: [
      "We do not ask for passport numbers, national ID numbers, full home addresses or financial account details during registration or onboarding. Such details are requested only inside a specific, justified and secure workflow, if ever.",
    ]},
    { heading: "Your controls", body: [
      "Export your data as JSON or delete your local account and profile anytime from Profile → Privacy & consent. Private notes and collections are never shown to providers or other users by default.",
      "Questions: WhatsApp +92 309 9201051. GlobalVista is developed by Future AI Technologies.",
    ]},
  ]} />;
}

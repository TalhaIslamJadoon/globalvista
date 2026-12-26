import type { Metadata } from "next";
import { Onboarding } from "@/components/Onboarding";
export const metadata: Metadata = { title: "Build your profile", description: "Guided, resumable onboarding that builds your unified GlobalVista profile.", alternates: { canonical: "/onboarding" }, robots: { index: false } };
export default function Page() { return <Onboarding />; }

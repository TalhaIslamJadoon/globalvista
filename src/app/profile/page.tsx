import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileDashboard } from "@/components/Profile";
export const metadata: Metadata = { title: "My profile", description: "Your unified GlobalVista profile: education, work, skills, preferences and privacy controls.", alternates: { canonical: "/profile" }, robots: { index: false } };
export default function Page() { return <Suspense fallback={<p className="gv-container py-14 text-muted">Loading profile…</p>}><ProfileDashboard /></Suspense>; }

import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmail } from "@/components/Auth";
export const metadata: Metadata = { title: "Verify your email", alternates: { canonical: "/verify-email" }, robots: { index: false } };
export default function Page() { return <Suspense fallback={<p className="gv-container py-14 text-muted">Loading…</p>}><VerifyEmail /></Suspense>; }

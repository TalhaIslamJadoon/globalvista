import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/Auth";
export const metadata: Metadata = { title: "Login", description: "Log in to your GlobalVista account.", alternates: { canonical: "/login" }, robots: { index: false } };
export default function Page() { return <Suspense fallback={<p className="gv-container py-14 text-muted">Loading…</p>}><LoginForm /></Suspense>; }

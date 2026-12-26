import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/Auth";
export const metadata: Metadata = { title: "Create your free account", description: "Create a free GlobalVista account to save opportunities, build your profile and discover matches.", alternates: { canonical: "/register" }, robots: { index: false } };
export default function Page() { return <Suspense fallback={<p className="gv-container py-14 text-muted">Loading…</p>}><RegisterForm /></Suspense>; }

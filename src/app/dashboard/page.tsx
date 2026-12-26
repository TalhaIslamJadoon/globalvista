import type { Metadata } from "next";
import { Dashboard } from "@/components/Dashboard";
export const metadata: Metadata = { title: "Dashboard", description: "Your matches, deadlines, saved opportunities and profile progress.", alternates: { canonical: "/dashboard" }, robots: { index: false } };
export default function Page() { return <Dashboard />; }

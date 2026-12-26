import type { Metadata } from "next";
import { AlertsCentre } from "@/components/Alerts";
export const metadata: Metadata = { title: "Alerts & Deadlines", description: "Saved-search alerts, notification inbox and deadline centre for your tracked opportunities.", alternates: { canonical: "/alerts" }, robots: { index: false } };
export default function Page() { return <AlertsCentre />; }

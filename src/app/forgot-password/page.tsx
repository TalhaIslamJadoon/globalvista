import type { Metadata } from "next";
import { ForgotForm } from "@/components/Auth";
export const metadata: Metadata = { title: "Forgot password", alternates: { canonical: "/forgot-password" }, robots: { index: false } };
export default function Page() { return <ForgotForm />; }

import type { Metadata } from "next";
import { MyMatches } from "@/components/Matches";
export const metadata: Metadata = { title: "My Matches", description: "Transparent scholarship matching: eligibility gate first, relevance ranking second, every result explained.", alternates: { canonical: "/matches" }, robots: { index: false } };
export default function Page() { return <MyMatches />; }

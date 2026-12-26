"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readSession } from "@/lib/account";
import { PERSONAL_EVENT, isSaved, toggleSaved, type SavedType } from "@/lib/personal";

const KIND_MAP: Record<string, SavedType> = {
  scholarship: "Scholarship", university: "University", country: "Country",
  course: "Course", guide: "Guide",
};

/**
 * Save is a protected action (Module 02/03): visitors are prompted to
 * register/login with the intended destination preserved. Public browsing
 * stays open. Duplicate saves are prevented by the personal store.
 */
export function SaveButton({ kind, slug, title, href, provider, country, deadline }: {
  kind: string; slug: string; title: string; href: string;
  provider?: string; country?: string; deadline?: string | null;
}) {
  const type = KIND_MAP[kind.toLowerCase()] ?? "Guide";
  const pathname = usePathname();
  const [saved, setSaved] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    const sync = () => { setSaved(isSaved(type, slug)); setSignedIn(readSession()); };
    sync();
    window.addEventListener(PERSONAL_EVENT, sync);
    window.addEventListener("gv-account-changed", sync);
    return () => {
      window.removeEventListener(PERSONAL_EVENT, sync);
      window.removeEventListener("gv-account-changed", sync);
    };
  }, [type, slug]);

  const cls = `inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
    saved ? "border-gold-500 bg-gold-500/10 text-navy-900"
    : "border-line text-slate-600 hover:border-global-blue hover:text-global-blue"}`;

  if (signedIn === false) {
    return (
      <Link href={`/register?next=${encodeURIComponent(pathname ?? href)}`} className={cls}
        title="Create a free account to save opportunities">
        ☆ Save
      </Link>
    );
  }
  return (
    <button type="button" aria-pressed={saved} className={cls}
      onClick={() => toggleSaved({ type, slug, title, href, provider, country,
        deadlineSnapshot: deadline ?? null })}>
      {saved ? "★ Saved" : "☆ Save"}
    </button>
  );
}

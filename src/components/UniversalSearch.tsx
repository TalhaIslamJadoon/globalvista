"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { countries } from "@/lib/data/countries";

const CATEGORIES = ["All", "Study", "Scholarship", "Job", "Visa", "Travel", "Business"] as const;

export function UniversalSearch() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPopular, setShowPopular] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim() && category === "All" && !destination.trim()) {
      setShowPopular(true); // spec: show popular categories instead of an error
      return;
    }
    setLoading(true);
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (category !== "All") params.set("category", category);
    if (destination.trim()) params.set("destination", destination.trim());
    router.push(`/search?${params.toString()}`);
  }

  return (
    <div id="search" className="mx-auto w-full max-w-[1120px] scroll-mt-28 rounded-2xl border border-line bg-white p-6 shadow-hover">
      <form onSubmit={submit} role="search" aria-label="Universal opportunity search"
        className="grid gap-3 md:grid-cols-[1fr_190px_220px_auto]">
        <div>
          <label htmlFor="us-keyword" className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Keyword</label>
          <input id="us-keyword" type="search" value={keyword} onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search opportunities around the world..." className="input" />
        </div>
        <div>
          <label htmlFor="us-category" className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Category</label>
          <select id="us-category" value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="input">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="us-destination" className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Destination</label>
          <input id="us-destination" type="text" value={destination} onChange={(e) => setDestination(e.target.value)}
            placeholder="Any country (global)" list="gv-countries" className="input" autoComplete="off" />
          <datalist id="gv-countries">
            {countries.map((c) => <option key={c.slug} value={c.name} />)}
          </datalist>
        </div>
        <div className="flex items-end">
          <button type="submit" disabled={loading} className="btn-primary w-full md:w-auto">
            {loading ? "Searching…" : "Search"}
          </button>
        </div>
      </form>
      {showPopular && (
        <div className="mt-5 border-t border-line pt-4" aria-live="polite">
          <p className="text-sm font-semibold text-ink">Popular right now</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[["Fully funded scholarships", "/scholarships"], ["Erasmus Mundus", "/search?q=Erasmus"],
              ["Study in Italy", "/countries/italy"], ["Study in Germany", "/countries/germany"],
              ["Government scholarships", "/scholarships?funding=Government"], ["Match my profile", "/match"]].map(([label, href]) => (
              <Link key={href + label} href={href}
                className="rounded-full bg-surface px-4 py-1.5 text-sm font-medium text-ink transition hover:bg-blue-50 hover:text-global-blue">
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

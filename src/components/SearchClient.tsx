"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchAll } from "@/lib/search";
import { EmptyState } from "./ui";

const POPULAR = ["Erasmus Mundus", "Italy", "Fully funded", "Germany", "Commonwealth", "Cybersecurity", "Hungary", "Korea"];
const CATEGORY_KINDS: Record<string, string[]> = {
  Study: ["Country", "University", "Course"],
  Scholarship: ["Scholarship"],
  Job: [],
  Visa: ["Country", "Guide"],
  Travel: ["Country"],
  Business: ["Country", "Guide"],
};

export function SearchClient() {
  const params = useSearchParams();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [recent, setRecent] = useState<string[]>([]);
  const category = params.get("category") ?? "";
  const destination = params.get("destination") ?? "";
  const query = params.get("q") ?? destination;

  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem("gv-recent-searches") ?? "[]")); } catch { /* ignore */ }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault(); inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const hits = useMemo(() => {
    let results = searchAll(query);
    const kinds = CATEGORY_KINDS[category];
    if (kinds) results = results.filter((h) => kinds.includes(h.kind));
    if (destination && query !== destination)
      results = results.filter((h) => (h.title + h.snippet).toLowerCase().includes(destination.toLowerCase()));
    return results;
  }, [query, category, destination]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof hits>();
    for (const h of hits) map.set(h.kind, [...(map.get(h.kind) ?? []), h]);
    return [...map.entries()];
  }, [hits]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (term) {
      const next = [term, ...recent.filter((r) => r !== term)].slice(0, 6);
      setRecent(next);
      localStorage.setItem("gv-recent-searches", JSON.stringify(next));
    }
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  }

  return (
    <div>
      <form onSubmit={submit} role="search" className="flex max-w-2xl gap-2">
        <label htmlFor="search-q" className="sr-only">Search GlobalVista (press / to focus)</label>
        <input id="search-q" ref={inputRef} type="search" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search countries, scholarships, universities, courses…  ( / )" className="input flex-1" />
        <button type="submit" className="btn-primary shrink-0">Search</button>
      </form>

      {(category || destination) && (
        <p className="mt-3 text-sm text-muted">
          Filtered{category && <> by category <strong className="text-ink">{category}</strong></>}
          {destination && <> · destination <strong className="text-ink">{destination}</strong></>}.{" "}
          <Link href="/search" className="font-semibold text-global-blue hover:underline">Clear filters</Link>
        </p>
      )}

      {!query && !category && (
        <div className="mt-8 space-y-6">
          {recent.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Recent searches</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {recent.map((r) => (
                  <Link key={r} href={`/search?q=${encodeURIComponent(r)}`}
                    className="rounded-full bg-surface px-4 py-1.5 text-sm font-medium text-ink hover:bg-blue-50 hover:text-global-blue">{r}</Link>
                ))}
              </div>
            </div>
          )}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Popular searches</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {POPULAR.map((r) => (
                <Link key={r} href={`/search?q=${encodeURIComponent(r)}`}
                  className="rounded-full bg-surface px-4 py-1.5 text-sm font-medium text-ink hover:bg-blue-50 hover:text-global-blue">{r}</Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {(query || category) && (
        <p className="mt-6 text-sm text-muted" aria-live="polite">
          {hits.length} result{hits.length === 1 ? "" : "s"}{query && <> for &ldquo;<strong className="text-ink">{query}</strong>&rdquo;</>}
        </p>
      )}

      {(query || category) && hits.length === 0 && (
        <div className="mt-6">
          <EmptyState title="No results found"
            body={category === "Job"
              ? "Verified job listings arrive in Phase 4 — we don't publish invented postings. Explore the careers centre for sponsorship guidance meanwhile."
              : "Try a country, subject or scholarship name — or browse the directories below."}
            actionHref={category === "Job" ? "/jobs" : "/scholarships"}
            actionLabel={category === "Job" ? "Open careers centre" : "Browse scholarships"} />
        </div>
      )}

      {grouped.map(([kind, items]) => (
        <section key={kind} className="mt-10" aria-label={`${kind} results`}>
          <h2 className="t-h4 text-navy-950">{kind}s <span className="text-base font-medium text-muted">({items.length})</span></h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {items.map((h) => (
              <article key={h.href + h.title} className="card p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-global-blue">{h.kind}</p>
                <h3 className="t-h5 mt-1 text-navy-950"><Link href={h.href} className="hover:underline">{h.title}</Link></h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{h.snippet}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

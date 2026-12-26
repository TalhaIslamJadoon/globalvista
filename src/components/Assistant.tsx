"use client";
import Link from "next/link";
import { useState } from "react";
import { countries } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { universities, courses } from "@/lib/data/universities";
import { programmes } from "@/lib/data/programmes";
import { lifecycleState, LIFECYCLE_LABEL } from "@/lib/types";

/** Module 13 — rule-based assistant over the VERIFIED seed dataset.
 * Every answer carries source links + verified dates; unknown topics get an
 * honest "I don't have verified data on that". LLM grounds on this same
 * dataset in the backend phase. */
interface Msg { from: "user" | "bot"; text: string; links?: { label: string; href: string }[] }
const SUGGESTIONS = [
  "Fully funded scholarships for master's",
  "Scholarships in Italy",
  "Universities in United Kingdom",
  "What closes soon?",
  "Compare Italy and Germany",
  "Visa basics for Canada",
  "Volunteering programmes",
];

function answer(qRaw: string): Msg {
  const q = qRaw.toLowerCase();
  const country = countries.find((c) => q.includes(c.name.toLowerCase()));
  const active = scholarships.filter((s) => ["open", "closing-soon", "urgent", "check"].includes(lifecycleState(s)));

  if (q.includes("compare")) {
    const found = countries.filter((c) => q.includes(c.name.toLowerCase()));
    if (found.length >= 2) return { from: "bot",
      text: found.map((c) => `${c.flag} ${c.name}: ${c.languages.join("/")} • ${c.currency}. ${c.educationOverview.split(".")[0]}.`).join("\n"),
      links: [{ label: "Open comparison tool", href: "/compare" }, ...found.map((c) => ({ label: c.name, href: `/countries/${c.slug}` }))] };
    return { from: "bot", text: "Name two seeded countries, e.g. “Compare Italy and Germany”, or use the comparison tool.", links: [{ label: "Compare countries", href: "/compare" }] };
  }
  if (q.includes("clos") || q.includes("deadline")) {
    const soon = active.filter((s) => s.deadline).sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1)).slice(0, 5);
    return { from: "bot",
      text: soon.length ? soon.map((s) => `${s.name} — ${LIFECYCLE_LABEL[lifecycleState(s)]}, deadline ${s.deadline} (verified ${s.lastVerified})`).join("\n")
        : "No verified fixed deadlines in current coverage.",
      links: soon.map((s) => ({ label: s.name, href: `/scholarships/${s.slug}` })) };
  }
  if (q.includes("visa") && country) return { from: "bot",
    text: `${country.flag} ${country.name}: ${country.immigrationOverview} (Source: ${country.sourceLabel}, verified ${country.lastVerified}. Fees: check official site.)`,
    links: [{ label: "Official authority ↗", href: country.sourceUrl }, { label: "Visa assessment", href: "/visas/assessment" }] };
  if (q.includes("volunteer") || q.includes("fellowship") || q.includes("exchange")) return { from: "bot",
    text: programmes.map((p) => `${p.name} (${p.type}) — ${p.deadlineNote}`).join("\n"),
    links: [{ label: "Volunteering & fellowships", href: "/volunteering" }] };
  if (q.includes("universit") || q.includes("course")) {
    const rows = country ? universities.filter((u) => u.countrySlug === country.slug) : universities;
    if (rows.length) return { from: "bot",
      text: rows.map((u) => `${u.name} — ${u.city}, ${u.country}. Programmes: ${u.knownProgrammes.length ? u.knownProgrammes.join(", ") : "listed on official site"}.`).join("\n"),
      links: rows.map((u) => ({ label: u.name, href: `/universities/${u.slug}` })) };
    return { from: "bot", text: `I don't have verified institution records for ${country?.name ?? "that"} yet — coverage is expanding. Courses in coverage: ${courses.length}.`,
      links: [{ label: "Course finder", href: "/courses" }, { label: "Coverage", href: "/coverage" }] };
  }
  if (q.includes("scholarship") || q.includes("funded") || q.includes("master") || q.includes("phd") || q.includes("bachelor")) {
    let rows = active;
    if (country) rows = rows.filter((s) => s.destinationSlug === country.slug || s.destination.toLowerCase().includes(country.name.toLowerCase()));
    if (q.includes("fully")) rows = rows.filter((s) => s.fullyFunded);
    if (q.includes("master")) rows = rows.filter((s) => s.levels.includes("Master's"));
    if (q.includes("phd")) rows = rows.filter((s) => s.levels.includes("PhD"));
    if (q.includes("bachelor")) rows = rows.filter((s) => s.levels.includes("Bachelor's"));
    if (!rows.length) return { from: "bot",
      text: "I don't have verified data matching that in current coverage. Try the scholarship finder or ask on WhatsApp — we never invent scholarships.",
      links: [{ label: "Scholarship finder", href: "/scholarships" }] };
    return { from: "bot",
      text: rows.slice(0, 6).map((s) => `${s.name} — ${s.destination}, ${s.fullyFunded ? "fully funded" : "partial funding"}, ${LIFECYCLE_LABEL[lifecycleState(s)]}${s.deadline ? `, deadline ${s.deadline}` : ""} (verified ${s.lastVerified})`).join("\n"),
      links: rows.slice(0, 6).map((s) => ({ label: s.name, href: `/scholarships/${s.slug}` })) };
  }
  if (country) return { from: "bot",
    text: `${country.flag} ${country.name} — capital ${country.capital}, ${country.languages.join("/")}, ${country.currency}. ${country.educationOverview.split(".")[0]}.`,
    links: [{ label: `${country.name} guide`, href: `/countries/${country.slug}` }] };
  return { from: "bot",
    text: "I don't have verified data on that yet. I can answer from our verified records about scholarships (by country/level), universities, deadlines, visas and volunteering — try a suggestion below, or message a human on WhatsApp.",
    links: [{ label: "Search everything", href: "/search" }, { label: "Help centre", href: "/help" }] };
}

export function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot",
    text: "Assalam-o-Alaikum! I'm the GlobalVista Assistant (early version). I answer only from verified records with official sources — no invented facts, no guarantees. Ask me about scholarships, universities, deadlines or visas." }]);
  const [input, setInput] = useState("");
  const ask = (q: string) => {
    if (!q.trim()) return;
    setMsgs((m) => [...m, { from: "user", text: q }, answer(q)]);
    setInput("");
  };
  return (
    <section className="card p-6">
      <div className="space-y-3" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${m.from === "user" ? "bg-global-blue text-white" : "bg-surface text-slate-800"}`}>
              {m.text}
              {m.links && (
                <span className="mt-2 flex flex-wrap gap-2">
                  {m.links.map((l) => l.href.startsWith("http")
                    ? <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-global-blue underline">{l.label}</a>
                    : <Link key={l.label} href={l.href} className="rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-global-blue underline">{l.label}</Link>)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)}
            className="min-h-[44px] rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink hover:border-global-blue">{s}</button>
        ))}
      </div>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Ask the assistant"
          placeholder="Ask about scholarships, universities, deadlines…" className="input flex-1" />
        <button type="submit" className="btn-primary">Ask</button>
      </form>
    </section>
  );
}

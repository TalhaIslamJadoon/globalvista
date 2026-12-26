"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { WHATSAPP } from "@/lib/types";

export function LegalPage({ title, updated, sections }: {
  title: string; updated: string; sections: { heading: string; body: string[] }[];
}) {
  return (
    <div className="gv-container py-10">
      <h1 className="t-h2 text-navy-950">{title}</h1>
      <p className="mt-2 text-sm text-muted">Last updated {updated} · GlobalVista, developed by Future AI Technologies</p>
      <div className="mt-8 max-w-3xl space-y-8">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="t-h5 text-navy-950">{s.heading}</h2>
            {s.body.map((p) => <p key={p.slice(0, 40)} className="mt-2 leading-relaxed text-slate-700">{p}</p>)}
          </section>
        ))}
      </div>
    </div>
  );
}

const FAQS: { q: string; a: string }[] = [
  { q: "Is GlobalVista free?", a: "Public browsing, search, guides and opportunity details are free. Official third-party costs (tuition, application, examination, visa, translation, medical, courier) remain yours where they apply. Optional personal study guidance is Rs 25,000 per student, stated upfront, with no guarantee." },
  { q: "Why does my account say 'preview'?", a: "Accounts are in local-first preview: your account and profile are stored only on this device until GlobalVista accounts launch. Your password is stored only as a salted hash, never plaintext. Email verification, MFA and cross-device sync activate at launch." },
  { q: "What does a match score mean?", a: "It is a transparent profile-fit indicator (goal, destination, level, subject, funding, timing) — never a probability of admission, scholarship award, employment or visa approval. Eligibility is checked separately, and unknown criteria stay unknown." },
  { q: "Why is a deadline 'check official site'?", a: "Because no fixed current-cycle deadline could be verified from the official source. We would rather say that than publish a guessed date. Expired deadlines are flagged automatically." },
  { q: "How does currency conversion work?", a: "The original/official amount always shows first. The converted amount uses your visitor country (Cloudflare header, or a one-time IP lookup) and is labelled approximate with the rate date. Override it anytime with the currency selector." },
  { q: "Where are my saved items stored?", a: "On this device in preview, organized in private collections with notes and statuses. Notes are never shown to providers. Export them anytime from Saved or Privacy settings." },
  { q: "Do you guarantee admission, scholarships or visas?", a: "No — and beware anyone who does. Governments and institutions decide. We provide verified information, transparent matching and optional guidance." },
  { q: "How do I report wrong information?", a: "Use the Report a correction page with official evidence, or WhatsApp +92 309 9201051. Disputed claims are suppressed until reviewed." },
];

export function HelpCentre() {
  const [q, setQ] = useState("");
  const list = FAQS.filter((f) => (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <label htmlFor="faq-search" className="mb-1 block text-sm font-semibold text-ink">Search help</label>
      <input id="faq-search" value={q} onChange={(e) => setQ(e.target.value)} className="input max-w-xl"
        placeholder="accounts, matching, deadlines, currency…" />
      <div className="mt-6 max-w-3xl space-y-3">
        {list.length === 0 && (
          <p className="card p-6 text-slate-600">No answers match “{q}”. Ask us on{" "}
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="font-semibold text-global-blue hover:underline">WhatsApp</a>.</p>
        )}
        {list.map((f) => (
          <details key={f.q} className="card p-5">
            <summary className="cursor-pointer font-bold text-navy-950">{f.q}</summary>
            <p className="mt-2 leading-relaxed text-slate-700">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("Study guidance");
  const [message, setMessage] = useState("");
  const labelCls = "mb-1 block text-sm font-semibold text-ink";
  const wa = `${WHATSAPP}?text=${encodeURIComponent(`Assalam o Alaikum, I am ${name || "a GlobalVista visitor"}. Topic: ${topic}. ${message}`)}`;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="card space-y-4 p-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="ct-name" className={labelCls}>Your name</label>
          <input id="ct-name" value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </div>
        <div>
          <label htmlFor="ct-topic" className={labelCls}>Topic</label>
          <select id="ct-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="input">
            {["Study guidance", "Scholarship question", "Report an error", "Institution / partnership", "Other"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ct-message" className={labelCls}>Message</label>
          <textarea id="ct-message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className="input" />
        </div>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary w-full sm:w-auto">
          Send via WhatsApp +92 309 9201051</a>
        <p className="text-xs text-muted">The form composes a WhatsApp message — nothing is stored on a server in preview.</p>
      </form>
      <div className="card h-fit p-6">
        <h2 className="t-h5 text-navy-950">Direct contact</h2>
        <ul className="mt-3 space-y-2 text-slate-700">
          <li>WhatsApp: <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="font-semibold text-global-blue hover:underline">+92 309 9201051</a></li>
          <li>Study guidance service: Rs 25,000 per student, stated upfront, no guarantee.</li>
          <li>Corrections: <Link href="/report-correction" className="font-semibold text-global-blue hover:underline">report with evidence</Link></li>
        </ul>
        <p className="mt-4 text-sm text-muted">
          GlobalVista is developed by Future AI Technologies. No office address is published until Talha
          confirms one — we do not invent company details.
        </p>
      </div>
    </div>
  );
}

/** Essential-only cookie consent + offline notice. No trackers installed. */
export function ConsentAndOffline() {
  const [show, setShow] = useState(false);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    setShow(!localStorage.getItem("gv-cookie-consent"));
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    setOffline(!navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return (
    <>
      {offline && (
        <p role="alert" className="fixed inset-x-0 top-0 z-[60] bg-warning px-4 py-2 text-center text-sm font-semibold text-white">
          You are offline — showing the last loaded page. Saved items and profile still work on this device.
        </p>
      )}
      {show && (
        <div role="dialog" aria-label="Cookie consent"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-2xl bg-navy-950 p-5 text-sm text-slate-200 shadow-hover sm:left-auto">
          <p>
            <strong className="text-white">Cookies:</strong> GlobalVista uses only essential storage
            (your currency/language choice, saved items and preview profile on this device). No advertising
            or analytics trackers are installed. See the{" "}
            <Link href="/cookies" className="font-semibold text-sky-accent underline">Cookie Policy</Link>.
          </p>
          <button type="button" className="btn-primary mt-3 !min-h-[44px] px-5 py-2"
            onClick={() => { localStorage.setItem("gv-cookie-consent", "essential-only"); setShow(false); }}>
            Got it — essential only
          </button>
        </div>
      )}
    </>
  );
}

export function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.origin + path : path;
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} — GlobalVista\n${url}`)}`}
        target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-[44px] items-center rounded-lg bg-success px-4 py-2 text-sm font-semibold text-white hover:brightness-110">
        Share on WhatsApp</a>
      <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm"
        onClick={async () => {
          try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setCopied(false); }
        }}>
        {copied ? "✓ Link copied" : "Copy link"}</button>
    </div>
  );
}

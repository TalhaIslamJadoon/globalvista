"use client";
import { useEffect, useState } from "react";
import { countries } from "@/lib/data/countries";
import { universities } from "@/lib/data/universities";
import { scholarships } from "@/lib/data/scholarships";
import { readLS, writeLS, uid, audit, type CommunityPost, type OrgSubmission } from "@/lib/platform";
import { Badge } from "./ui";

/** Module 15 — community hub. Groups derive from real seed entities;
 * Q&A is local-first preview. NO fake members, posts or testimonials. */
export function CommunityHub() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [form, setForm] = useState({ group: "General", author: "", title: "", body: "" });
  const [answerText, setAnswerText] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { setPosts(readLS("gv-community", [])); }, []);
  const save = (next: CommunityPost[]) => { setPosts(next); writeLS("gv-community", next); };
  const groups = ["General", ...countries.slice(0, 8).map((c) => `Study in ${c.name}`),
    ...universities.slice(0, 4).map((u) => u.name), "Erasmus Mundus", "Jobs abroad"];
  const post = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.body) { setMsg("Title and question are required."); return; }
    save([{ id: uid(), group: form.group, author: form.author || "Anonymous",
      title: form.title, body: form.body, answers: [], at: new Date().toISOString() }, ...posts]);
    setForm({ ...form, title: "", body: "" }); setMsg("Posted (preview: visible on this device; public community launches with moderation + accounts).");
  };
  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Groups</h2>
        <p className="mt-1 text-sm text-muted">Groups follow our verified coverage ({countries.length} countries, {universities.length} institutions, {scholarships.length} scholarships). Member counts publish only when real.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {groups.map((g) => <span key={g} className="rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-slate-700">{g}</span>)}
        </div>
      </section>
      <form onSubmit={post} className="card grid gap-4 p-6 sm:grid-cols-2">
        <h2 className="t-h4 text-navy-950 sm:col-span-2">Ask the community</h2>
        <label className="block text-sm font-semibold text-ink">Group
          <select value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} className="input mt-1">
            {groups.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label className="block text-sm font-semibold text-ink">Your name (optional)
          <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="input mt-1" /></label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Question title *
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input mt-1" /></label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Details *
          <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={3} className="input mt-1" /></label>
        <div className="sm:col-span-2"><button type="submit" className="btn-primary">Post question</button>
          {msg && <span className="ml-3 text-sm text-slate-700" role="status">{msg}</span>}</div>
      </form>
      {posts.length === 0
        ? <p className="card p-6 text-slate-700">No questions yet — yours could be the first. We never seed fake posts.</p>
        : posts.map((p) => (
          <article key={p.id} className="card p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">{p.group} • {p.author} • {p.at.slice(0, 10)}{p.reported ? " • reported" : ""}</p>
            <h3 className="mt-1 font-bold text-navy-950">{p.title}</h3>
            <p className="mt-1 whitespace-pre-line text-slate-700">{p.body}</p>
            {p.answers.map((a, i) => (
              <div key={i} className="mt-3 rounded-lg bg-surface px-3 py-2 text-sm">
                <strong>{a.author}:</strong> {a.body} <span className="text-muted">({a.at.slice(0, 10)})</span>
              </div>
            ))}
            <div className="mt-3 flex flex-wrap gap-2">
              <input aria-label="Your answer" value={answerText[p.id] ?? ""}
                onChange={(e) => setAnswerText({ ...answerText, [p.id]: e.target.value })}
                placeholder="Write a helpful answer…" className="input max-w-md flex-1" />
              <button type="button" className="btn-secondary" onClick={() => {
                const body = (answerText[p.id] ?? "").trim(); if (!body) return;
                save(posts.map((x) => x.id === p.id
                  ? { ...x, answers: [...x.answers, { author: form.author || "Anonymous", body, at: new Date().toISOString() }] } : x));
                setAnswerText({ ...answerText, [p.id]: "" });
              }}>Answer</button>
              <button type="button" className="btn-secondary" onClick={() => {
                save(posts.map((x) => x.id === p.id ? { ...x, reported: true } : x));
                audit("Community post reported", p.title);
              }}>Report</button>
            </div>
          </article>
        ))}
    </div>
  );
}

export function MentorshipForm() {
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ name: "", contact: "", topic: "Study abroad", note: "" });
  return (
    <form className="card grid gap-4 p-6 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      const rows = readLS("gv-mentorship", [] as unknown[]);
      writeLS("gv-mentorship", [{ id: uid(), ...form, at: new Date().toISOString() }, ...rows]);
      setMsg("Interest saved (preview, this device). Mentors are verified before any matching — no fake mentor profiles.");
    }}>
      <h2 className="t-h4 text-navy-950 sm:col-span-2">Mentorship interest</h2>
      <label className="block text-sm font-semibold text-ink">Name
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input mt-1" /></label>
      <label className="block text-sm font-semibold text-ink">WhatsApp / email
        <input required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} className="input mt-1" /></label>
      <label className="block text-sm font-semibold text-ink">Topic
        <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="input mt-1">
          {["Study abroad", "Scholarships", "Jobs abroad", "Visas", "Business"].map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="block text-sm font-semibold text-ink">What help do you need?
        <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="input mt-1" /></label>
      <div className="sm:col-span-2"><button type="submit" className="btn-primary">Register interest</button>
        {msg && <span className="ml-3 text-sm text-slate-700" role="status">{msg}</span>}</div>
    </form>
  );
}

/** Module 14 — organization portal preview: register + submit listing to review. */
export function OrgPortal() {
  const [rows, setRows] = useState<OrgSubmission[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ orgName: "", orgType: "University", contactEmail: "",
    website: "", listingType: "Programme", title: "", officialUrl: "", details: "" });
  useEffect(() => { setRows(readLS("gv-org-submissions", [])); }, []);
  const field = (label: string, key: keyof typeof form, ph = "") => (
    <label className="block text-sm font-semibold text-ink">{label}
      <input value={form[key]} placeholder={ph} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input mt-1" /></label>
  );
  return (
    <div className="space-y-6">
      <form className="card grid gap-4 p-6 sm:grid-cols-2" onSubmit={(e) => {
        e.preventDefault();
        if (!form.orgName || !form.contactEmail || !form.title || !form.officialUrl) {
          setMsg("Organization, contact email, listing title and official URL are required — nothing publishes without verification."); return;
        }
        const row: OrgSubmission = { id: uid(), ...form, status: "awaiting-review", at: new Date().toISOString() };
        const next = [row, ...rows]; setRows(next); writeLS("gv-org-submissions", next);
        audit("Organization listing submitted", `${form.orgName}: ${form.title}`);
        setMsg("Submitted to the review queue. An editor verifies identity + official source before anything publishes. Preview: stored on this device, reviewed in /admin.");
      }}>
        <h2 className="t-h4 text-navy-950 sm:col-span-2">Register & submit a listing</h2>
        {field("Organization legal name *", "orgName")}
        <label className="block text-sm font-semibold text-ink">Organization type
          <select value={form.orgType} onChange={(e) => setForm({ ...form, orgType: e.target.value })} className="input mt-1">
            {["University", "College", "Employer", "Scholarship provider", "Hajj/Umrah provider", "Travel/accommodation", "NGO", "Other"].map((t) => <option key={t}>{t}</option>)}</select></label>
        {field("Official contact email *", "contactEmail")}{field("Website", "website", "https://")}
        <label className="block text-sm font-semibold text-ink">Listing type
          <select value={form.listingType} onChange={(e) => setForm({ ...form, listingType: e.target.value })} className="input mt-1">
            {["Programme", "Scholarship", "Job", "Package", "Volunteering", "Other"].map((t) => <option key={t}>{t}</option>)}</select></label>
        {field("Listing title *", "title")}{field("Official URL (evidence) *", "officialUrl", "https://")}
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Details (deadline, eligibility, fees — only as officially published)
          <textarea value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} rows={3} className="input mt-1" /></label>
        <div className="sm:col-span-2"><button type="submit" className="btn-primary">Submit for verification</button>
          {msg && <p className="mt-2 text-sm text-slate-700" role="status">{msg}</p>}</div>
      </form>
      {rows.length > 0 && (
        <section className="card p-6">
          <h2 className="t-h4 text-navy-950">Your submissions (org dashboard preview)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {rows.map((r) => <li key={r.id} className="rounded-lg border border-line px-3 py-2">
              <strong>{r.title}</strong> — {r.orgName} • {r.listingType} •{" "}
              <Badge variant={r.status === "approved-local" ? "verified" : r.status === "rejected-local" ? "expired" : "pending"}>{r.status.replace("-", " ")}</Badge>
            </li>)}
          </ul>
        </section>
      )}
    </div>
  );
}

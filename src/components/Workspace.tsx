"use client";
import { useEffect, useState } from "react";
import { readAccount } from "@/lib/account";
import { APP_STAGES, readLS, writeLS, uid, type Application } from "@/lib/platform";

/** Module 12 — application tracker (local-first). */
export function ApplicationTracker() {
  const [rows, setRows] = useState<Application[]>([]);
  const [form, setForm] = useState({ title: "", organisation: "", deadline: "" });
  useEffect(() => { setRows(readLS("gv-applications", [])); }, []);
  const save = (next: Application[]) => { setRows(next); writeLS("gv-applications", next); };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;
    save([{ id: uid(), title: form.title, organisation: form.organisation, stage: "Researching",
      deadline: form.deadline, notes: "", at: new Date().toISOString(),
      checklist: ["Documents ready", "Eligibility checked on official site", "Application submitted on official portal", "Confirmation saved"].map((label) => ({ label, done: false })) }, ...rows]);
    setForm({ title: "", organisation: "", deadline: "" });
  };
  const patch = (id: string, p: Partial<Application>) => save(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  return (
    <div className="space-y-6">
      <form onSubmit={add} className="card grid gap-4 p-6 sm:grid-cols-4">
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Opportunity / programme *
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input mt-1" placeholder="e.g. Erasmus Mundus — HumanResponse" /></label>
        <label className="block text-sm font-semibold text-ink">Organisation
          <input value={form.organisation} onChange={(e) => setForm({ ...form, organisation: e.target.value })} className="input mt-1" /></label>
        <label className="block text-sm font-semibold text-ink">Deadline
          <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="input mt-1" /></label>
        <div className="sm:col-span-4"><button type="submit" className="btn-primary">Add application</button>
          <span className="ml-3 text-sm text-muted">Stored on this device. GlobalVista never claims you submitted — only you confirm that.</span></div>
      </form>
      {rows.length === 0 && <p className="card p-6 text-slate-700">No applications tracked yet. Add your first scholarship, admission or job application above.</p>}
      {rows.map((r) => (
        <article key={r.id} className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-bold text-navy-950">{r.title}</h3>
              <p className="text-sm text-muted">{r.organisation}{r.deadline ? ` • deadline ${r.deadline}` : ""}</p>
            </div>
            <label className="text-sm font-semibold text-ink">Stage
              <select value={r.stage} onChange={(e) => patch(r.id, { stage: e.target.value })} className="input ml-2 max-w-[200px]">
                {APP_STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {r.checklist.map((c, i) => (
              <li key={c.label}><label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2">
                <input type="checkbox" checked={c.done} className="h-5 w-5"
                  onChange={() => patch(r.id, { checklist: r.checklist.map((x, j) => (j === i ? { ...x, done: !x.done } : x)) })} />
                <span className={c.done ? "text-muted line-through" : ""}>{c.label}</span></label></li>
            ))}
          </ul>
          <label className="mt-3 block text-sm font-semibold text-ink">Notes
            <textarea value={r.notes} onChange={(e) => patch(r.id, { notes: e.target.value })} rows={2} className="input mt-1" /></label>
          <button type="button" className="btn-secondary mt-3" onClick={() => save(rows.filter((x) => x.id !== r.id))}>Remove</button>
        </article>
      ))}
    </div>
  );
}

/** Module 12 — CV builder from the saved profile. Truthful: only profile data. */
export function CvBuilder() {
  const [cv, setCv] = useState("");
  useEffect(() => {
    const acc = readAccount();
    if (!acc) { setCv(""); return; }
    const p = acc.profile;
    const name = p.displayName || `${p.firstName} ${p.lastName}`.trim();
    const lines = [
      name || "Your name", acc.email,
      p.nationality ? `Nationality: ${p.nationality}` : "",
      p.residenceCity || p.residenceCountry ? `Location: ${[p.residenceCity, p.residenceCountry].filter(Boolean).join(", ")}` : "",
      "", "EDUCATION",
      ...p.education.map((e) => `- ${e.qualification} ${e.fieldOfStudy} — ${e.institutionName}${e.gradeValue ? ` (${e.gradeValue}${e.gradeScale ? "/" + e.gradeScale : ""})` : ""}`.trim()),
      "", "EXPERIENCE",
      ...p.experience.map((e) => `- ${e.jobTitle} — ${e.employer}`.trim()),
      "", "SKILLS", p.skills.join(", "),
      "", "LANGUAGES", p.languages.map((l) => `${l.language} (${l.proficiency})`).join(", "),
    ].filter((l) => l !== undefined);
    setCv(lines.join("\n"));
  }, []);
  const download = () => {
    const blob = new Blob([cv], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "globalvista-cv.txt"; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="card p-6">
      <h2 className="t-h4 text-navy-950">CV from your profile</h2>
      <p className="mt-1 text-sm text-muted">Built only from what you saved in your profile — nothing is invented. Edit freely, then download or print. Complete your profile first for a fuller CV.</p>
      <textarea value={cv} onChange={(e) => setCv(e.target.value)} rows={18}
        placeholder="Create a free account and complete your profile, then your CV appears here."
        className="input mt-4 font-mono text-sm" aria-label="CV text" />
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={download} disabled={!cv}>Download CV (.txt)</button>
        <button type="button" className="btn-secondary" onClick={() => window.print()}>Print</button>
      </div>
    </section>
  );
}

/** Module 12 — SOP/motivation outline builder: questions -> outline in YOUR words.
 * Never fabricates qualifications; you write the final statement. */
const SOP_QS = [
  "Why this programme, and why now?",
  "What is your academic/professional background so far? (facts only)",
  "Which specific courses, labs or faculty fit your goals?",
  "What will you do after graduating? (home-country impact if asked)",
  "What challenges have you overcome, and what did you learn?",
  "Why this country/university over others?",
];
export function SopBuilder() {
  const [answers, setAnswers] = useState<string[]>(SOP_QS.map(() => ""));
  const [outline, setOutline] = useState("");
  useEffect(() => { setAnswers(readLS("gv-sop-answers", SOP_QS.map(() => ""))); }, []);
  const set = (i: number, v: string) => {
    const next = answers.map((a, j) => (j === i ? v : a));
    setAnswers(next); writeLS("gv-sop-answers", next);
  };
  const build = () => setOutline(
    SOP_QS.map((q, i) => `## ${i + 1}. ${q}\n${answers[i].trim() || "(your words here — 3-5 sentences)"}`).join("\n\n"));
  return (
    <section className="card p-6">
      <h2 className="t-h4 text-navy-950">Statement of purpose — outline builder</h2>
      <p className="mt-1 text-sm text-muted">Answer in your own words; we structure the outline. We never write or invent your statement — selection committees check originality, and your real story is stronger.</p>
      <div className="mt-4 space-y-4">
        {SOP_QS.map((q, i) => (
          <label key={q} className="block text-sm font-semibold text-ink">{i + 1}. {q}
            <textarea value={answers[i] ?? ""} onChange={(e) => set(i, e.target.value)} rows={3} className="input mt-1" /></label>
        ))}
      </div>
      <button type="button" className="btn-primary mt-4" onClick={build}>Build my outline</button>
      {outline && <textarea value={outline} readOnly rows={16} className="input mt-4 font-mono text-sm" aria-label="SOP outline" />}
    </section>
  );
}

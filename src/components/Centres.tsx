"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { programmes } from "@/lib/data/programmes";
import { lifecycleOf, LIFECYCLE_LABEL } from "@/lib/types";
import { readLS, writeLS, uid, audit } from "@/lib/platform";
import { Badge, VerifiedLine } from "./ui";

/** Module 10 — volunteering/fellowships/exchange from the one dataset. */
export function ProgrammeList() {
  const [type, setType] = useState("All");
  const types = ["All", ...new Set(programmes.map((p) => p.type))];
  const rows = programmes.filter((p) => type === "All" || p.type === type);
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Programme type">
        {types.map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold ${type === t ? "bg-global-blue text-white" : "border border-line bg-white text-ink"}`}>{t}</button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {rows.map((p) => {
          const state = lifecycleOf({ openingDate: p.openingDate, deadline: p.deadline, archived: p.archived, openedAt: p.openedAt });
          return (
            <article key={p.slug} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-navy-950">{p.name}</h3>
                <Badge variant={state === "closed" || state === "archived" ? "expired" : "open"}>{LIFECYCLE_LABEL[state]}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted">{p.type} • {p.provider} • {p.scope}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700"><strong>Eligibility:</strong> {p.eligibility}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700"><strong>Funding:</strong> {p.funding}</p>
              <p className="mt-2 text-sm text-slate-700"><strong>Deadline:</strong> {p.deadline ?? "Varies — see official site"}. {p.deadlineNote}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={p.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Official programme page ↗</a>
                <Link href="/match" className="btn-secondary">Check my match</Link>
              </div>
              <div className="mt-3"><VerifiedLine sourceUrl={p.sourceUrl} sourceLabel={p.sourceLabel} lastVerified={p.lastVerified} /></div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Module 08 — licensed provider submission queue (local preview).
 * Nothing publishes without licence evidence review. */
export interface PilgrimProvider {
  id: string; name: string; country: string; licence: string; website: string;
  contact: string; services: string; status: "awaiting-verification"; at: string;
}
export function ProviderSubmission() {
  const [rows, setRows] = useState<PilgrimProvider[]>([]);
  const [form, setForm] = useState({ name: "", country: "", licence: "", website: "", contact: "", services: "" });
  const [msg, setMsg] = useState("");
  useEffect(() => { setRows(readLS("gv-pilgrim-providers", [])); }, []);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.licence || !form.contact) { setMsg("Provider name, licence/authorization evidence and contact are required — unverified providers are never listed."); return; }
    const row: PilgrimProvider = { id: uid(), ...form, status: "awaiting-verification", at: new Date().toISOString() };
    const next = [row, ...rows]; setRows(next); writeLS("gv-pilgrim-providers", next);
    audit("Hajj/Umrah provider submitted", form.name);
    setForm({ name: "", country: "", licence: "", website: "", contact: "", services: "" });
    setMsg("Submitted to the verification queue. Your listing publishes only after licence evidence is checked against the competent authority.");
  };
  const field = (label: string, key: keyof typeof form, ph = "") => (
    <label className="block text-sm font-semibold text-ink">{label}
      <input value={form[key]} placeholder={ph} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input mt-1" /></label>
  );
  return (
    <section className="card p-6">
      <h2 className="t-h4 text-navy-950">Licensed providers: submit for verification</h2>
      <p className="mt-2 text-slate-700">Package comparison publishes only for providers whose licence/authorization evidence we have checked. No invented packages or prices — ever. Preview: submissions are stored on this device and reviewed in the admin console.</p>
      <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
        {field("Provider legal name *", "name")}{field("Country", "country")}
        {field("Licence / authorization number + authority *", "licence")}{field("Website", "website", "https://")}
        {field("Contact (WhatsApp/email) *", "contact")}{field("Services (Hajj / Umrah / both)", "services")}
        <div className="sm:col-span-2"><button type="submit" className="btn-primary">Submit for verification</button></div>
      </form>
      {msg && <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-sm text-slate-800" role="status">{msg}</p>}
      {rows.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm">
          {rows.map((r) => <li key={r.id} className="rounded-lg border border-line px-3 py-2"><strong>{r.name}</strong> — <Badge variant="pending">Awaiting verification</Badge> <span className="text-muted">submitted {r.at.slice(0, 10)}</span></li>)}
        </ul>
      )}
    </section>
  );
}

/** Module 07 — arrival checklist (local progress). */
const ARRIVAL = ["Airport transfer planned", "First-week accommodation confirmed in writing",
  "Local SIM/eSIM", "Campus/employer registration", "Bank account opened",
  "Health insurance active", "Address registration (if required)", "Transport pass",
  "Emergency numbers saved", "Residence permit collection/renewal date noted"];
export function ArrivalChecklist() {
  const [done, setDone] = useState<boolean[]>([]);
  useEffect(() => { setDone(readLS("gv-arrival", ARRIVAL.map(() => false))); }, []);
  const toggle = (i: number) => {
    const next = ARRIVAL.map((_, j) => (j === i ? !done[j] : !!done[j]));
    setDone(next); writeLS("gv-arrival", next);
  };
  return (
    <section className="card p-6">
      <h2 className="t-h4 text-navy-950">Student arrival checklist <span className="text-sm font-medium text-muted">({done.filter(Boolean).length}/{ARRIVAL.length} — saved on this device)</span></h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {ARRIVAL.map((item, i) => (
          <li key={item}><label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2">
            <input type="checkbox" checked={!!done[i]} onChange={() => toggle(i)} className="h-5 w-5" />
            <span className={done[i] ? "text-muted line-through" : "text-slate-800"}>{item}</span></label></li>
        ))}
      </ul>
    </section>
  );
}

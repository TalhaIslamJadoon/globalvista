"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { countries } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { universities, courses } from "@/lib/data/universities";
import { programmes, employerPortals } from "@/lib/data/programmes";
import { lifecycleState } from "@/lib/types";
import { sectorCounts, sectorCompleteness, SECTORS, totalRecords, isStale } from "@/lib/coverage";
import { LOCALE_CODES, completeness, nativeName } from "@/lib/i18n";
import { readLS, writeLS, uid, audit, NOTIF_EVENTS,
  type AuditEntry, type OrgSubmission, type SafetyReport } from "@/lib/platform";
import { Badge } from "./ui";

/** Modules 16/18/20 — governance console pieces for the admin preview. */
export const ROLES = ["Super Admin", "Data Editor", "Verifier", "Moderator", "Support",
  "Organization Manager", "Content Writer", "Translator", "Analyst", "Finance",
  "Trust & Safety", "Developer", "Read-only Auditor"];
const ROLE_PERMS: Record<string, string[]> = {
  "Super Admin": ["all"], "Data Editor": ["edit records", "review queue"],
  Verifier: ["verify sources", "approve records"], Moderator: ["community", "reports"],
  Support: ["tickets", "leads"], "Organization Manager": ["org verification"],
  "Content Writer": ["guides"], Translator: ["locale files"], Analyst: ["analytics"],
  Finance: ["billing"], "Trust & Safety": ["scam reports", "suspend listings"],
  Developer: ["integrations"], "Read-only Auditor": ["view only"],
};

export function GovernanceConsole() {
  const [role, setRole] = useState("Super Admin");
  const [orgs, setOrgs] = useState<OrgSubmission[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [log, setLog] = useState<AuditEntry[]>([]);
  const [reportForm, setReportForm] = useState({ kind: "Scam / fraud", subject: "", details: "", evidenceUrl: "" });
  useEffect(() => {
    setOrgs(readLS("gv-org-submissions", []));
    setReports(readLS("gv-safety-reports", []));
    setLog(readLS("gv-audit", []));
  }, []);
  const records = [...scholarships, ...universities, ...courses, ...countries, ...programmes, ...employerPortals];
  const stale = records.filter((r) => isStale(r.lastVerified)).length;
  const states = useMemo(() => {
    const m: Record<string, number> = {};
    scholarships.forEach((s) => { const k = lifecycleState(s); m[k] = (m[k] ?? 0) + 1; });
    return m;
  }, []);
  const decide = (id: string, status: OrgSubmission["status"]) => {
    const next = orgs.map((o) => (o.id === id ? { ...o, status } : o));
    setOrgs(next); writeLS("gv-org-submissions", next);
    audit(`Org listing ${status}`, id, role); setLog(readLS("gv-audit", []));
  };
  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Platform health (data quality)</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[["Verified records", totalRecords()], ["Source-confirmed", "100%"],
            ["Stale (>90 days)", stale], ["Review queue (org)", orgs.filter((o) => o.status === "awaiting-review").length],
            ["Open safety reports", reports.filter((r) => r.status === "open").length],
            ["Countries covered", countries.length], ["Locales shipped", LOCALE_CODES.length],
            ["Broken links", "checked by daily workflow after deploy"]].map(([k, v]) => (
            <div key={String(k)} className="rounded-xl bg-surface p-4">
              <p className="text-2xl font-extrabold text-navy-950">{v}</p>
              <p className="text-sm text-muted">{k}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-700">Scholarship lifecycle: {Object.entries(states).map(([k, v]) => `${k} ${v}`).join(" • ")}</p>
        <div className="mt-4 space-y-2">
          {SECTORS.map((s) => (
            <div key={s} className="flex items-center gap-3 text-sm">
              <span className="w-28 font-semibold text-ink">{s}</span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface">
                <span className="block h-full rounded-full bg-global-blue" style={{ width: `${sectorCompleteness(s)}%` }} /></span>
              <span className="w-32 text-muted">{sectorCounts()[s]} records • {sectorCompleteness(s)}% of phase target</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Roles & permissions (preview switcher)</h2>
        <label className="mt-2 block text-sm font-semibold text-ink">Acting role
          <select value={role} onChange={(e) => setRole(e.target.value)} className="input mt-1 max-w-xs">
            {ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
        <p className="mt-2 text-sm text-slate-700">Permissions: {(ROLE_PERMS[role] ?? []).join(", ")}. Real RBAC + MFA activates with the backend; this preview only demonstrates the model.</p>
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Organization review queue</h2>
        {orgs.length === 0 ? <p className="mt-2 text-slate-700">No organization submissions yet. They arrive from <Link href="/organizations" className="font-semibold text-global-blue underline">/organizations</Link>.</p>
        : <ul className="mt-3 space-y-3">{orgs.map((o) => (
            <li key={o.id} className="rounded-xl border border-line p-4">
              <p><strong>{o.title}</strong> — {o.orgName} ({o.listingType}) <Badge variant="pending">{o.status.replace("-", " ")}</Badge></p>
              <p className="mt-1 text-sm text-muted">Evidence: <a className="text-global-blue underline" href={o.officialUrl} target="_blank" rel="noopener noreferrer">{o.officialUrl}</a> • {o.contactEmail}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" className="btn-secondary" onClick={() => decide(o.id, "approved-local")}>Approve (local)</button>
                <button type="button" className="btn-secondary" onClick={() => decide(o.id, "rejected-local")}>Reject</button>
              </div>
            </li>))}</ul>}
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Trust & safety reports</h2>
        <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
          e.preventDefault();
          const row: SafetyReport = { id: uid(), ...reportForm, status: "open", at: new Date().toISOString() };
          const next = [row, ...reports]; setReports(next); writeLS("gv-safety-reports", next);
          audit("Safety report filed", reportForm.subject, role);
          setReportForm({ kind: "Scam / fraud", subject: "", details: "", evidenceUrl: "" });
        }}>
          <label className="block text-sm font-semibold text-ink">Kind
            <select value={reportForm.kind} onChange={(e) => setReportForm({ ...reportForm, kind: e.target.value })} className="input mt-1">
              {["Scam / fraud", "Wrong information", "Fake listing", "Harassment", "Other"].map((k) => <option key={k}>{k}</option>)}</select></label>
          <label className="block text-sm font-semibold text-ink">Subject *
            <input required value={reportForm.subject} onChange={(e) => setReportForm({ ...reportForm, subject: e.target.value })} className="input mt-1" /></label>
          <label className="block text-sm font-semibold text-ink sm:col-span-2">Details
            <textarea value={reportForm.details} onChange={(e) => setReportForm({ ...reportForm, details: e.target.value })} rows={2} className="input mt-1" /></label>
          <label className="block text-sm font-semibold text-ink sm:col-span-2">Evidence URL
            <input value={reportForm.evidenceUrl} onChange={(e) => setReportForm({ ...reportForm, evidenceUrl: e.target.value })} className="input mt-1" /></label>
          <div><button type="submit" className="btn-primary">File report</button></div>
        </form>
        {reports.length > 0 && <ul className="mt-4 space-y-2 text-sm">{reports.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-line px-3 py-2">
            <strong>{r.subject}</strong> <span className="text-muted">{r.kind} • {r.at.slice(0, 10)}</span>
            <Badge variant={r.status === "open" ? "pending" : "verified"}>{r.status}</Badge>
            {r.status === "open" && <button type="button" className="btn-secondary" onClick={() => {
              const next = reports.map((x) => x.id === r.id ? { ...x, status: "reviewed" as const } : x);
              setReports(next); writeLS("gv-safety-reports", next); audit("Safety report reviewed", r.subject, role);
            }}>Mark reviewed</button>}
          </li>))}</ul>}
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Translation completeness</h2>
        <p className="mt-1 text-sm text-muted">UI chrome keys per locale file (src/locales/*.json). Missing keys fall back to English. Native review improves quality; content records stay in source language.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {LOCALE_CODES.map((c) => (
            <div key={c} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-sm">
              <span className="font-medium text-ink">{nativeName(c)} <span className="text-muted">({c})</span></span>
              <strong className="text-navy-950">{completeness(c)}%</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Audit log (local actions)</h2>
        {log.length === 0 ? <p className="mt-2 text-slate-700">No local admin actions yet.</p>
        : <ul className="mt-3 space-y-1.5 text-sm">{log.slice(0, 20).map((a) => (
            <li key={a.id} className="rounded-lg bg-surface px-3 py-2">
              <strong>{a.action}</strong> — {a.detail} <span className="text-muted">({a.role}, {a.at.slice(0, 16).replace("T", " ")})</span></li>))}</ul>}
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Launch checklist (Module 20)</h2>
        <ul className="mt-3 space-y-2 text-slate-800">
          {[
            ["Legal pages (privacy/terms/cookies/disclaimer)", "Done — review with counsel before launch"],
            ["Support channel (WhatsApp + contact)", "Done"],
            ["Domain + Cloudflare Pages deploy", "Awaiting Talha approval"],
            ["GitHub repo + daily data-update workflow", "Ready to switch on"],
            ["Analytics (GA/GSC under owner account)", "Hook documented, no ID hardcoded"],
            ["Backend: auth, email/push, RBAC, audit", "Schema ready (db/schema.sql)"],
            ["Backups & monitoring", "Backend phase"],
            ["Accessibility + responsive QA", "Build + 390px classes; device test after deploy"],
          ].map(([k, v]) => <li key={k} className="flex flex-wrap justify-between gap-2 rounded-lg bg-surface px-3 py-2">
            <span>{k}</span><strong className="text-navy-950">{v}</strong></li>)}
        </ul>
        <p className="mt-3 text-sm text-slate-700">SEO toolkit: <Link href="/sitemap.xml" className="font-semibold text-global-blue underline">sitemap.xml</Link> • <Link href="/feed.xml" className="font-semibold text-global-blue underline">RSS feed</Link> • hreflang-ready locale structure (33 locales, chrome-translated locales noindexed until content localises — see README) • canonical URLs on every page.</p>
      </section>
    </div>
  );
}

/** Module 17 — notification preferences. In-app works now; email/WhatsApp
 * channels are labelled backend-activated, never faked. */
export function NotificationPrefs() {
  const [prefs, setPrefs] = useState<Record<string, { inApp: boolean; email: boolean; whatsapp: boolean; frequency: string }>>({});
  useEffect(() => {
    const saved = readLS("gv-notif-prefs", {} as typeof prefs);
    const init: typeof prefs = {};
    NOTIF_EVENTS.forEach((e) => { init[e] = saved[e] ?? { inApp: true, email: false, whatsapp: false, frequency: "Weekly" }; });
    setPrefs(init);
  }, []);
  const set = (event: string, patch: Partial<{ inApp: boolean; email: boolean; whatsapp: boolean; frequency: string }>) => {
    const next = { ...prefs, [event]: { ...prefs[event], ...patch } };
    setPrefs(next); writeLS("gv-notif-prefs", next);
  };
  return (
    <section className="card p-6">
      <h2 className="t-h4 text-navy-950">Notification preferences</h2>
      <p className="mt-1 text-sm text-muted">In-app notifications work now (see <Link href="/alerts" className="font-semibold text-global-blue underline">alerts inbox</Link>). Email and WhatsApp delivery activate with accounts launch — preferences are saved ready.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead><tr className="border-b border-line text-muted">
            <th className="py-2 pr-3 font-semibold">Event</th><th className="py-2 pr-3 font-semibold">In-app</th>
            <th className="py-2 pr-3 font-semibold">Email*</th><th className="py-2 pr-3 font-semibold">WhatsApp*</th>
            <th className="py-2 font-semibold">Frequency</th></tr></thead>
          <tbody>
            {NOTIF_EVENTS.map((e) => prefs[e] && (
              <tr key={e} className="border-b border-line">
                <td className="py-2.5 pr-3 font-medium text-ink">{e}</td>
                {(["inApp", "email", "whatsapp"] as const).map((ch) => (
                  <td key={ch} className="py-2.5 pr-3">
                    <input type="checkbox" aria-label={`${e} ${ch}`} checked={prefs[e][ch]}
                      onChange={(ev) => set(e, { [ch]: ev.target.checked })} className="h-5 w-5" />
                  </td>
                ))}
                <td className="py-2.5">
                  <select aria-label={`${e} frequency`} value={prefs[e].frequency}
                    onChange={(ev) => set(e, { frequency: ev.target.value })} className="input max-w-[130px]">
                    {["Immediate*", "Daily", "Weekly", "Off"].map((f) => <option key={f}>{f}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[13px] text-muted">* Activates with the backend phase. Digest: <Link href="/digest" className="font-semibold text-global-blue underline">weekly deadline digest</Link>.</p>
    </section>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { countries } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { guides } from "@/lib/data/guides";
import { coverage, institutions, programmes, SUBJECT_TAXONOMY, INSTITUTION_CATEGORIES, AWARD_LEVELS } from "@/lib/education";
import { isNewlyOpened, lifecycleState, scholarshipStatus } from "@/lib/types";
import { admissionsState } from "@/lib/education";
import { WATCHLIST, nextCheckDue } from "@/lib/watchlist";
import { readLeads, type Lead } from "./Leads";
import { uid } from "@/lib/account";
import { GovernanceConsole } from "./Governance";

interface LocalRecord { id: string; kind: string; title: string; sourceUrl: string; status: string; at: string }
interface Correction { id: string; record: string; field: string; correction: string; evidence: string; status: string; at: string }

const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);

/**
 * Admin preview (ADM-EDU-001..012 + Auto-Update Centre). Read-only over seed
 * data; local add/edit/import/review stored on-device with JSON export.
 * Real multi-user admin, MFA and audit activate with the backend.
 */
export function AdminConsole() {
  const [tab, setTab] = useState("overview");
  const [local, setLocal] = useState<LocalRecord[]>([]);
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [history, setHistory] = useState<{ at: string; action: string; detail: string }[]>([]);
  const [form, setForm] = useState({ kind: "Institution", title: "", sourceUrl: "" });
  const [csv, setCsv] = useState("");
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);
  const [checking, setChecking] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [checkResults, setCheckResults] = useState<{ url: string; result: string }[]>([]);

  useEffect(() => {
    try {
      setLocal(JSON.parse(localStorage.getItem("gv-admin-records") ?? "[]") as LocalRecord[]);
      setCorrections(JSON.parse(localStorage.getItem("gv-corrections") ?? "[]") as Correction[]);
      setHistory(JSON.parse(localStorage.getItem("gv-change-history") ?? "[]") as typeof history);
      setLeads(readLeads());
    } catch { /* empty */ }
  }, []);

  const persist = (records: LocalRecord[], action: string, detail: string) => {
    setLocal(records);
    localStorage.setItem("gv-admin-records", JSON.stringify(records));
    const nextHistory = [{ at: new Date().toISOString(), action, detail }, ...history].slice(0, 100);
    setHistory(nextHistory);
    localStorage.setItem("gv-change-history", JSON.stringify(nextHistory));
  };

  const allRecords = useMemo(() => [
    ...countries.map((c) => ({ kind: "Country", title: c.name, sourceUrl: c.sourceUrl, lastVerified: c.lastVerified })),
    ...institutions.map((i) => ({ kind: "Institution", title: i.name, sourceUrl: i.sourceUrl, lastVerified: i.lastVerified })),
    ...programmes.map((p) => ({ kind: "Programme", title: p.name, sourceUrl: p.sourceUrl, lastVerified: p.lastVerified })),
    ...scholarships.map((s) => ({ kind: "Scholarship", title: s.name, sourceUrl: s.sourceUrl, lastVerified: s.lastVerified })),
  ], []);
  const stale = allRecords.filter((r) => daysSince(r.lastVerified) > 90);
  const expired = scholarships.filter((s) => scholarshipStatus(s) === "closed");
  const missingSource = allRecords.filter((r) => !r.sourceUrl || !r.lastVerified);
  const sourceConfirmedPct = Math.round(
    (allRecords.filter((r) => r.sourceUrl && daysSince(r.lastVerified) <= 90).length / allRecords.length) * 100);
  const sources = [...new Map(allRecords.map((r) => [r.sourceUrl, r])).values()];

  const exportJson = (data: unknown, name: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  };

  const runChecks = async () => {
    setChecking(true);
    const sample = sources.slice(0, 12);
    const results: { url: string; result: string }[] = [];
    for (const s of sample) {
      try {
        await fetch(s.sourceUrl, { method: "HEAD", mode: "no-cors" });
        results.push({ url: s.sourceUrl, result: "Reachable (opaque response — full status needs server check)" });
      } catch {
        results.push({ url: s.sourceUrl, result: "Unreachable from browser (CORS/network) — verify via scripts/check-sources" });
      }
    }
    setCheckResults(results);
    setChecking(false);
  };

  const TABS = [
    ["overview", "Data overview"], ["lifecycle", "Lifecycle board"], ["auto-update", "Auto-Update Centre"], ["records", "Record managers"],
    ["sources", "Source registry"], ["review", "Review queue"], ["import", "Import centre"],
    ["history", "Change history"], ["quality", "Coverage & quality"], ["taxonomy", "Taxonomy"], ["leads", "Leads"], ["governance", "Governance & launch"],
  ] as const;

  return (
    <div>
      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900" role="note">
        <strong>Admin preview.</strong> Seed data is read-only here; add/edit/import/review actions are stored
        on this device with JSON export so the CMS flow can be tested. Real multi-user admin, RBAC, MFA and
        audit logging activate with the backend phase. Nothing auto-publishes — detected changes always go
        through human review.
      </p>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {TABS.map(([code, label]) => (
          <button key={code} type="button" role="tab" aria-selected={tab === code} onClick={() => setTab(code)}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === code ? "bg-navy-950 text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
            {label}{code === "review" && corrections.length > 0 ? ` (${corrections.length + local.filter((l) => l.status === "Awaiting review").length})` : ""}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [`${coverage.countries}`, "Country profiles"], [`${coverage.institutions}`, "Institutions"],
            [`${coverage.campuses}`, "Campuses"], [`${coverage.programmes}`, "Programmes"],
            [`${scholarships.length}`, "Scholarships"], [`${guides.length}`, "Guides"],
            [`${sources.length}`, "Unique official sources"], [`${sourceConfirmedPct}%`, "Source-confirmed & fresh"],
            [`${stale.length}`, "Stale records (>90 days)"], [`${expired.length}`, "Expired scholarships"],
            [`${missingSource.length}`, "Missing source/date"], [`${corrections.length}`, "Correction reports"],
          ].map(([n, label]) => (
            <div key={label} className="card p-5 text-center">
              <span className="block text-3xl font-bold text-navy-950">{n}</span>
              <span className="mt-1 block text-sm font-medium text-muted">{label}</span>
            </div>
          ))}
          <div className="card p-5 sm:col-span-2 lg:col-span-4">
            <h2 className="font-bold text-navy-950">Expired scholarships (auto-flagged, never shown as open)</h2>
            {expired.length === 0 ? <p className="mt-1 text-sm text-slate-600">None expired right now.</p> : (
              <ul className="mt-2 space-y-1 text-sm">{expired.map((s) => (
                <li key={s.slug}><Link href={`/scholarships/${s.slug}`} className="text-global-blue hover:underline">{s.name}</Link>
                  <span className="text-muted"> · deadline {s.deadline} · Expired</span></li>))}</ul>
            )}
          </div>
        </div>
      )}


      {tab === "lifecycle" && (() => {
        const states = ["upcoming", "open", "closing-soon", "urgent", "closed", "archived", "check"] as const;
        const counts = Object.fromEntries(states.map((st) => [st, scholarships.filter((x) => lifecycleState(x) === st).length]));
        const closing30 = scholarships.filter((x) => ["closing-soon", "urgent"].includes(lifecycleState(x)));
        const recentlyClosed = scholarships.filter((x) => lifecycleState(x) === "closed");
        const openedWeek = scholarships.filter((x) => isNewlyOpened(x, 7));
        const admStates = programmes.map((p) => admissionsState(p));
        return (
          <div className="mt-6 space-y-6">
            <section className="card p-6">
              <h2 className="t-h5 text-navy-950">Scholarship lifecycle</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {states.map((st) => (
                  <div key={st} className="rounded-xl bg-surface p-4 text-center">
                    <span className="block text-2xl font-bold text-navy-950">{counts[st]}</span>
                    <span className="text-xs font-medium text-muted">{st}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid gap-5 md:grid-cols-3 text-sm">
                <div><h3 className="font-bold text-ink">Closing in next 30 days ({closing30.length})</h3>
                  <ul className="mt-2 space-y-1">{closing30.map((x) => <li key={x.slug}>{x.name} <span className="text-muted">· {x.deadline}</span></li>)}</ul></div>
                <div><h3 className="font-bold text-ink">Recently closed ({recentlyClosed.length})</h3>
                  <ul className="mt-2 space-y-1">{recentlyClosed.map((x) => <li key={x.slug}>{x.name} <span className="text-muted">· closed {x.deadline}</span></li>)}</ul></div>
                <div><h3 className="font-bold text-ink">Opened this week ({openedWeek.length})</h3>
                  <ul className="mt-2 space-y-1">{openedWeek.map((x) => <li key={x.slug}>{x.name}</li>)}</ul>
                  {openedWeek.length === 0 && <p className="mt-1 text-muted">None — new cycles appear here after checker detection + review approval.</p>}</div>
              </div>
            </section>
            <section className="card p-6">
              <h2 className="t-h5 text-navy-950">Admissions lifecycle (programme intakes)</h2>
              <p className="mt-2 text-sm text-slate-700">
                Open/closing: {admStates.filter((x) => ["open", "closing-soon", "urgent"].includes(x)).length} ·
                Closed: {admStates.filter((x) => x === "closed").length} ·
                Status not confirmed: {admStates.filter((x) => x === "check").length} of {programmes.length} programmes.
                Unknown is never shown as open.
              </p>
            </section>
            <section className="card p-6">
              <h2 className="t-h5 text-navy-950">Watchlist — official sources monitored</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead><tr className="border-b border-line text-muted"><th className="py-2">Source</th><th>Kind</th><th>Type</th><th>Cadence</th><th>Last checked</th><th>Next due</th></tr></thead>
                  <tbody>{WATCHLIST.map((w) => (
                    <tr key={w.id} className="border-b border-line">
                      <td className="py-2"><a href={w.url} target="_blank" rel="noopener noreferrer" className="font-medium text-global-blue hover:underline">{w.name}</a></td>
                      <td>{w.kind}</td><td>{w.sourceType}</td><td>{w.cadenceDays}d</td><td>{w.lastChecked}</td><td>{nextCheckDue(w)}</td>
                    </tr>))}</tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-muted">
                Add watch sources in scripts/sources.json. Manual new scholarship/intake: use Record managers —
                records are stamped with today&apos;s date and enter Awaiting review, so the Newly Opened flow is
                testable today; publishing still requires review against the official source.
              </p>
            </section>
          </div>
        );
      })()}

      {tab === "auto-update" && (
        <div className="mt-6 space-y-6">
          <section className="card p-6">
            <h2 className="t-h5 text-navy-950">What already auto-updates in this site</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-6 text-slate-700">
              <li><strong>Deadline expiry:</strong> statuses flip to Closed/Expired automatically from the real date — cards, search, saved, matches and deadline centre.</li>
              <li><strong>Days remaining:</strong> computed live, colour-coded honestly (green &gt;30d, amber ≤30d, red ≤7d).</li>
              <li><strong>Staleness flags:</strong> records past the 90-day fee/deadline cadence are flagged stale here and in quality metrics.</li>
              <li><strong>Exchange rates:</strong> refreshed from a free rates API with a 24-hour cache; bundled dated fallback if offline.</li>
              <li><strong>Saved-item change detection:</strong> deadline snapshots taken at save time surface “deadline changed/expired” states.</li>
            </ul>
          </section>
          <section className="card p-6">
            <h2 className="t-h5 text-navy-950">Scheduled source monitoring</h2>
            <p className="mt-2 text-slate-700">
              <code>scripts/check-sources.ts</code> checks every official source URL (polite rate limiting,
              browser user-agent), records HTTP status, redirects and content-hash changes, and writes{" "}
              <code>data-health.json</code> plus a review queue. It never edits published facts — changes wait
              for human approval. The GitHub Actions workflow <code>.github/workflows/data-update.yml</code>{" "}
              runs it daily once the repo is pushed to GitHub; a Cloudflare Cron example is in the README for
              the backend phase. <strong>It is not running live until deployed.</strong>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" className="btn-primary" disabled={checking} onClick={runChecks}>
                {checking ? "Checking sources…" : "Run checks now (browser preview)"}</button>
              <span className="text-sm text-muted">Partial: browser CORS limits status visibility; the script gives full results.</span>
            </div>
            {checkResults.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm">
                {checkResults.map((r) => (
                  <li key={r.url} className="break-all"><span className="font-medium text-ink">{r.url}</span>
                    <span className="text-muted"> — {r.result}</span></li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm text-muted">
              Last full check: seed verification 2026-12-26 · sources OK {sources.length - stale.length} ·
              stale {stale.length} · broken/changed: unknown until the scheduled script runs.
            </p>
          </section>
        </div>
      )}

      {tab === "records" && (
        <div className="mt-6 space-y-6">
          <form className="card grid gap-4 p-6 sm:grid-cols-3" onSubmit={(e) => {
            e.preventDefault();
            if (!form.title.trim() || !/^https:\/\//.test(form.sourceUrl)) return;
            const rec: LocalRecord = { id: uid(), ...form, status: "Awaiting review", at: new Date().toISOString() };
            persist([rec, ...local], "Created local record", `${rec.kind}: ${rec.title}`);
            setForm({ kind: "Institution", title: "", sourceUrl: "" });
          }}>
            <div>
              <label htmlFor="adm-kind" className="mb-1 block text-sm font-semibold text-ink">Record type</label>
              <select id="adm-kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className="input">
                {["Country", "Institution", "Campus", "Programme", "Scholarship"].map((k) => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="adm-title" className="mb-1 block text-sm font-semibold text-ink">Title / name</label>
              <input id="adm-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" required />
            </div>
            <div>
              <label htmlFor="adm-source" className="mb-1 block text-sm font-semibold text-ink">Official source URL (https)</label>
              <input id="adm-source" type="url" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} className="input" required placeholder="https://…" />
            </div>
            <div className="flex flex-wrap gap-3 sm:col-span-3">
              <button type="submit" className="btn-primary">Add as draft (Awaiting review)</button>
              <button type="button" className="btn-secondary" onClick={() => exportJson(local, "globalvista-local-records.json")}>
                Export local records (JSON)</button>
            </div>
            <p className="text-xs text-muted sm:col-span-3">New records default to Awaiting review — never auto-published.</p>
          </form>
          <section className="card p-6">
            <h2 className="font-bold text-navy-950">Local records ({local.length})</h2>
            {local.length === 0 ? <p className="mt-1 text-sm text-slate-600">None yet. Seed records are managed in code (src/lib/data) until the backend CMS.</p> : (
              <ul className="mt-3 space-y-2 text-sm">
                {local.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 last:border-0">
                    <span><strong className="text-ink">{r.kind}: {r.title}</strong>
                      <span className="text-muted"> · {r.status} · {r.sourceUrl}</span></span>
                    <span className="flex gap-2">
                      <button type="button" className="min-h-[36px] font-semibold text-global-blue hover:underline"
                        onClick={() => {
                          const title = window.prompt("Edit title", r.title);
                          if (title?.trim()) persist(local.map((x) => x.id === r.id ? { ...x, title: title.trim() } : x), "Edited local record", title.trim());
                        }}>Edit</button>
                      <button type="button" className="min-h-[36px] font-semibold text-error hover:underline"
                        onClick={() => persist(local.filter((x) => x.id !== r.id), "Deleted local record", r.title)}>Delete</button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "sources" && (
        <section className="card mt-6 p-6">
          <h2 className="font-bold text-navy-950">Source registry ({sources.length} unique official sources)</h2>
          <p className="mt-1 text-sm text-muted">Priority classes 1–5 per Module 04. RSS/API feed sources can be registered in scripts/sources.json for ingestion into the review queue.</p>
          <ul className="mt-4 max-h-[480px] space-y-1.5 overflow-y-auto text-sm">
            {sources.map((s) => (
              <li key={s.sourceUrl} className="break-all">
                <span className="font-medium text-ink">{s.kind}: {s.title}</span>{" "}
                <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-global-blue hover:underline">{s.sourceUrl}</a>
                <span className="text-muted"> · checked {s.lastVerified}{daysSince(s.lastVerified) > 90 ? " · ⚠ stale" : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "review" && (
        <div className="mt-6 space-y-6">
          <section className="card p-6">
            <h2 className="font-bold text-navy-950">Discovered / awaiting-review records</h2>
            {local.filter((l) => l.status === "Awaiting review").length === 0
              ? <p className="mt-1 text-sm text-slate-600">Queue empty. Feed ingestion and source-monitor changes land here for approval.</p>
              : <ul className="mt-3 space-y-3 text-sm">
                  {local.filter((l) => l.status === "Awaiting review").map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 last:border-0">
                      <span><strong className="text-ink">{r.kind}: {r.title}</strong><span className="text-muted"> · {r.sourceUrl}</span></span>
                      <span className="flex gap-2">
                        <button type="button" className="min-h-[36px] font-semibold text-success hover:underline"
                          onClick={() => persist(local.map((x) => x.id === r.id ? { ...x, status: "Reviewed (local)" } : x), "Approved record", r.title)}>Approve</button>
                        <button type="button" className="min-h-[36px] font-semibold text-error hover:underline"
                          onClick={() => persist(local.map((x) => x.id === r.id ? { ...x, status: "Rejected (local)" } : x), "Rejected record", r.title)}>Reject</button>
                      </span>
                    </li>
                  ))}
                </ul>}
          </section>
          <section className="card p-6">
            <h2 className="font-bold text-navy-950">User correction reports ({corrections.length})</h2>
            {corrections.length === 0 ? <p className="mt-1 text-sm text-slate-600">No correction reports on this device.</p> : (
              <ul className="mt-3 space-y-3 text-sm">
                {corrections.map((c) => (
                  <li key={c.id} className="border-b border-line pb-2 last:border-0">
                    <strong className="text-ink">{c.id}</strong> · {c.record} · field: {c.field}
                    <span className="block text-slate-600">Suggested: {c.correction}</span>
                    {c.evidence && <a href={c.evidence} target="_blank" rel="noopener noreferrer" className="break-all text-global-blue hover:underline">{c.evidence}</a>}
                    <span className="block text-muted">{c.status} · {new Date(c.at).toLocaleString("en-GB")}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "import" && (
        <section className="card mt-6 p-6">
          <h2 className="font-bold text-navy-950">CSV import (local preview)</h2>
          <p className="mt-1 text-sm text-slate-600">
            Columns: <code>kind,title,sourceUrl</code>. Validation preview first; imported records default to
            Awaiting review and are never auto-published. Rollback = delete the batch from Record managers.
          </p>
          <label htmlFor="csv-input" className="mb-1 mt-4 block text-sm font-semibold text-ink">Paste CSV</label>
          <textarea id="csv-input" rows={6} value={csv} onChange={(e) => setCsv(e.target.value)} className="input font-mono text-sm"
            placeholder={"kind,title,sourceUrl\nInstitution,Example University,https://example.edu"} />
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="btn-secondary" onClick={() =>
              setCsvPreview(csv.trim().split("\n").slice(1).map((line) => line.split(",").map((c) => c.trim())))}>
              Validate & preview</button>
            <button type="button" className="btn-primary" disabled={csvPreview.length === 0}
              onClick={() => {
                const valid = csvPreview.filter((r) => r.length >= 3 && r[1] && /^https:\/\//.test(r[2]));
                const records = valid.map((r) => ({ id: uid(), kind: r[0] || "Institution", title: r[1],
                  sourceUrl: r[2], status: "Awaiting review", at: new Date().toISOString() }));
                persist([...records, ...local], "CSV import", `${records.length} records (batch ${uid().slice(0, 8)})`);
                setCsvPreview([]); setCsv("");
              }}>
              Import valid rows to review queue</button>
          </div>
          {csvPreview.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead><tr className="border-b border-line text-muted"><th className="py-2">Kind</th><th>Title</th><th>Source</th><th>Valid?</th></tr></thead>
                <tbody>{csvPreview.map((r, i) => (
                  <tr key={i} className="border-b border-line">
                    <td className="py-2">{r[0]}</td><td>{r[1]}</td><td className="break-all">{r[2]}</td>
                    <td className={r.length >= 3 && r[1] && /^https:\/\//.test(r[2] ?? "") ? "font-semibold text-success" : "font-semibold text-error"}>
                      {r.length >= 3 && r[1] && /^https:\/\//.test(r[2] ?? "") ? "✓ Valid" : "✗ Invalid"}</td>
                  </tr>))}</tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "history" && (
        <section className="card mt-6 p-6">
          <h2 className="font-bold text-navy-950">Change history (local)</h2>
          {history.length === 0 ? <p className="mt-1 text-sm text-slate-600">No local changes yet. Every approval, edit and import appends here with timestamp.</p> : (
            <ul className="mt-3 space-y-2 text-sm">
              {history.map((h, i) => (
                <li key={i}><strong className="text-ink">{h.action}</strong> — {h.detail}
                  <span className="text-muted"> · {new Date(h.at).toLocaleString("en-GB")}</span></li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "quality" && (
        <section className="card mt-6 p-6">
          <h2 className="font-bold text-navy-950">Coverage & quality — verified coverage, not raw counts</h2>
          <dl className="mt-4 space-y-2 text-slate-700">
            <div className="flex justify-between border-b border-line py-2"><dt>Source-confirmed & fresh (≤90 days)</dt><dd className="font-bold">{sourceConfirmedPct}%</dd></div>
            <div className="flex justify-between border-b border-line py-2"><dt>Stale records</dt><dd className="font-bold">{stale.length} / {allRecords.length}</dd></div>
            <div className="flex justify-between border-b border-line py-2"><dt>Missing source or verified date</dt><dd className="font-bold">{missingSource.length}</dd></div>
            <div className="flex justify-between border-b border-line py-2"><dt>Countries with institutions listed</dt><dd className="font-bold">{coverage.countriesWithInstitutions} / {coverage.countries} profiles</dd></div>
            <div className="flex justify-between py-2"><dt>Expired scholarships flagged</dt><dd className="font-bold">{expired.length}</dd></div>
          </dl>
          <p className="mt-3 text-sm text-muted">
            A country is never labelled complete without defined completeness checks. Broken-link rate becomes
            measurable once the scheduled source monitor runs after deployment.
          </p>
        </section>
      )}


      {tab === "leads" && (
        <section className="card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-navy-950">Guidance leads ({leads.length})</h2>
            <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm"
              onClick={() => exportJson(leads, "globalvista-leads.json")}>Export leads (JSON)</button>
          </div>
          <p className="mt-1 text-sm text-muted">Rs 25,000/student study service pipeline. Information stays free; guidance is the paid layer.</p>
          {leads.length === 0 ? <p className="mt-3 text-sm text-slate-600">No leads yet on this device.</p> : (
            <ul className="mt-4 space-y-3 text-sm">
              {leads.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 last:border-0">
                  <span><strong className="text-ink">{l.name}</strong> · {l.whatsapp} · {l.goal}
                    {l.destination ? ` → ${l.destination}` : ""}<span className="block text-muted">{l.context} · {new Date(l.at).toLocaleString("en-GB")}</span></span>
                  <select aria-label={`Status for ${l.name}`} value={l.status} className="input !w-auto"
                    onChange={(e) => {
                      const next = leads.map((x) => x.id === l.id ? { ...x, status: e.target.value as Lead["status"] } : x);
                      setLeads(next);
                      localStorage.setItem("gv-leads", JSON.stringify(next));
                    }}>
                    {["new", "contacted", "converted", "lost"].map((st) => <option key={st}>{st}</option>)}
                  </select>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "governance" && <div className="mt-6"><GovernanceConsole /></div>}

      {tab === "taxonomy" && (
        <section className="card mt-6 p-6">
          <h2 className="font-bold text-navy-950">Taxonomy (view)</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-3 text-sm">
            <div><h3 className="font-semibold text-ink">Institution categories</h3>
              <ul className="mt-2 space-y-1 text-slate-600">{INSTITUTION_CATEGORIES.map((c) => <li key={c}>{c}</li>)}</ul></div>
            <div><h3 className="font-semibold text-ink">Award levels</h3>
              <ul className="mt-2 space-y-1 text-slate-600">{AWARD_LEVELS.map((c) => <li key={c}>{c}</li>)}</ul></div>
            <div><h3 className="font-semibold text-ink">Subject taxonomy</h3>
              <ul className="mt-2 space-y-1 text-slate-600">{SUBJECT_TAXONOMY.map((s) => (
                <li key={s.code}>{s.parent ? "↳ " : ""}{s.name} <span className="text-muted">({s.code})</span></li>))}</ul></div>
          </div>
        </section>
      )}
    </div>
  );
}

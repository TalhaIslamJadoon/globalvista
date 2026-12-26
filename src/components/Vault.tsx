"use client";
import { useCallback, useEffect, useState } from "react";
import { uid } from "@/lib/platform";

/** Module 11 — local-first document vault. Files live in IndexedDB on THIS
 * device only in preview; nothing is uploaded. OCR activates with backend —
 * fields are confirmed manually, extraction is never faked. */
interface VaultDoc {
  id: string; name: string; type: string; expiry: string; note: string;
  size: number; mime: string; addedAt: string; blob?: Blob;
}
const TYPES = ["Passport", "National ID", "Transcript", "Degree certificate", "CV",
  "Language test", "Financial proof", "Admission/offer letter", "Visa/permit",
  "Reference letter", "Photo", "Other"];
const CHECKLIST = ["Passport", "Transcript", "Degree certificate", "CV", "Language test", "Financial proof"];

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("globalvista-vault", 1);
    req.onupgradeneeded = () => { req.result.createObjectStore("docs", { keyPath: "id" }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function allDocs(): Promise<VaultDoc[]> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = d.transaction("docs").objectStore("docs").getAll();
    req.onsuccess = () => resolve(req.result as VaultDoc[]);
    req.onerror = () => reject(req.error);
  });
}
async function putDoc(doc: VaultDoc) {
  const d = await db();
  return new Promise<void>((resolve, reject) => {
    const req = d.transaction("docs", "readwrite").objectStore("docs").put(doc);
    req.onsuccess = () => resolve(); req.onerror = () => reject(req.error);
  });
}
async function delDoc(id: string) {
  const d = await db();
  return new Promise<void>((resolve, reject) => {
    const req = d.transaction("docs", "readwrite").objectStore("docs").delete(id);
    req.onsuccess = () => resolve(); req.onerror = () => reject(req.error);
  });
}

export function Vault() {
  const [docs, setDocs] = useState<VaultDoc[]>([]);
  const [type, setType] = useState("Passport");
  const [expiry, setExpiry] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const refresh = useCallback(async () => { try { setDocs(await allDocs()); } catch { setMsg("IndexedDB unavailable in this browser."); } }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files)) {
      await putDoc({ id: uid(), name: f.name, type, expiry, note, size: f.size, mime: f.type,
        addedAt: new Date().toISOString(), blob: f });
    }
    setMsg("Saved on this device only. Confirm the document type and expiry date yourself — automatic scanning (OCR) activates with the backend; we never fake extracted data.");
    refresh();
  };
  const download = (d: VaultDoc) => {
    if (!d.blob) return;
    const url = URL.createObjectURL(d.blob);
    const a = document.createElement("a"); a.href = url; a.download = d.name; a.click();
    URL.revokeObjectURL(url);
  };
  const daysTo = (iso: string) => Math.ceil((new Date(iso + "T23:59:59").getTime() - Date.now()) / 86400000);
  const have = new Set(docs.map((d) => d.type));

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Add a document (scanner intake)</h2>
        <p className="mt-1 text-sm text-muted">Image or PDF. Files never leave this device in preview. Set the type and expiry, then choose the file — you confirm every field manually.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-semibold text-ink">Document type
            <select value={type} onChange={(e) => setType(e.target.value)} className="input mt-1">
              {TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="block text-sm font-semibold text-ink">Expiry date (if any)
            <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className="input mt-1" /></label>
          <label className="block text-sm font-semibold text-ink">Note
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. attested copy" className="input mt-1" /></label>
        </div>
        <label className="btn-primary mt-4 inline-block cursor-pointer">
          Choose file(s)
          <input type="file" accept="image/*,.pdf" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
        </label>
        {msg && <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-sm text-slate-800" role="status">{msg}</p>}
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Readiness checklist</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {CHECKLIST.map((t) => (
            <li key={t} className="flex items-center gap-2 text-slate-800">
              <span aria-hidden className={have.has(t) ? "text-success" : "text-muted"}>{have.has(t) ? "✓" : "○"}</span>
              {t} {have.has(t) ? "" : <span className="text-sm text-muted">— not in vault yet</span>}
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="t-h4 text-navy-950">Your documents ({docs.length})</h2>
        {docs.length === 0
          ? <p className="mt-2 text-slate-700">No documents yet. Add your passport and transcripts so expiry alerts and application checklists can work for you.</p>
          : <ul className="mt-3 divide-y divide-line">
              {docs.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-navy-950">{d.name}</p>
                    <p className="text-sm text-muted">{d.type} • {(d.size / 1024).toFixed(0)} KB • added {d.addedAt.slice(0, 10)}{d.note ? ` • ${d.note}` : ""}</p>
                    {d.expiry && (
                      <p className={`text-sm font-semibold ${daysTo(d.expiry) < 0 ? "text-error" : daysTo(d.expiry) <= 90 ? "text-warning" : "text-success"}`}>
                        {daysTo(d.expiry) < 0 ? `Expired ${d.expiry}` : `Expires ${d.expiry} (${daysTo(d.expiry)} days)`}
                      </p>
                    )}
                  </div>
                  <button type="button" className="btn-secondary" onClick={() => download(d)}>Download</button>
                  <button type="button" className="btn-secondary" onClick={async () => { await delDoc(d.id); refresh(); }}>Delete</button>
                </li>
              ))}
            </ul>}
      </section>
    </div>
  );
}

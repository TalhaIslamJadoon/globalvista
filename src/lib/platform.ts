/** Local-first platform stores for Modules 11-17 (preview).
 * Everything stays on-device until the backend phase; UI labels say so. */
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export function readLS<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; }
  catch { return fallback; }
}
export function writeLS(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

/* M14 organization submissions -> local review queue */
export interface OrgSubmission {
  id: string; orgName: string; orgType: string; contactEmail: string; website: string;
  listingType: string; title: string; officialUrl: string; details: string;
  status: "awaiting-review" | "approved-local" | "rejected-local"; at: string;
}
/* M15 community (local preview, no fake members/posts) */
export interface CommunityPost {
  id: string; group: string; author: string; title: string; body: string;
  answers: { author: string; body: string; at: string }[]; at: string; reported?: boolean;
}
/* M16 trust & safety reports + audit log */
export interface SafetyReport {
  id: string; kind: string; subject: string; details: string; evidenceUrl: string;
  status: "open" | "reviewed" | "closed"; at: string;
}
export interface AuditEntry { id: string; action: string; detail: string; role: string; at: string }
export function audit(action: string, detail: string, role = "Editor (preview)") {
  const log = readLS<AuditEntry[]>("gv-audit", []);
  writeLS("gv-audit", [{ id: uid(), action, detail, role, at: new Date().toISOString() }, ...log].slice(0, 200));
}
/* M12 applications tracker */
export interface Application {
  id: string; title: string; organisation: string; stage: string;
  deadline: string; notes: string; checklist: { label: string; done: boolean }[]; at: string;
}
export const APP_STAGES = ["Researching", "Preparing", "Submitted", "Assessment/Interview", "Offer", "Rejected", "Withdrawn"];
/* M17 notification preferences */
export interface NotifPrefs {
  events: Record<string, { inApp: boolean; email: boolean; whatsapp: boolean; frequency: string }>;
}
export const NOTIF_EVENTS = [
  "New matching opportunity", "Deadline in 30 days", "Deadline in 7 days",
  "Saved item closed/changed", "New admissions opened", "Weekly digest",
];

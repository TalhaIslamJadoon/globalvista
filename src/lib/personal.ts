/**
 * Module 03 local-first personal data: saved opportunities, collections,
 * alerts, notifications, activity, match feedback. Stored on-device until
 * the backend phase (schema in db/schema.sql mirrors these shapes).
 */
export type SavedType = "Scholarship" | "University" | "Country" | "Course" | "Guide";
export type PersonalStatus = "interested" | "researching" | "preparing" | "applied" | "not-pursuing";

export interface SavedItem {
  id: string; // `${type}:${slug}` — duplicate-save prevention
  type: SavedType; slug: string; title: string; href: string;
  provider?: string; country?: string;
  savedAt: string; updatedAt: string;
  deadlineSnapshot: string | null; // deadline at save time (change tracking)
  note: string; status: PersonalStatus;
  collectionIds: string[];
  reminderAt: string | null;
}
export interface Collection { id: string; name: string; description: string; visibility: "private"; createdAt: string }
export interface Alert {
  id: string; name: string; query: string; category: string; destination: string;
  frequency: "daily" | "weekly" | "off"; active: boolean; createdAt: string; lastSentAt: string | null;
}
export interface Notification {
  id: string; type: string; title: string; body: string; href?: string;
  createdAt: string; readAt: string | null;
}
export interface Activity { id: string; action: string; item: string; href?: string; at: string }

interface PersonalStore {
  saved: SavedItem[]; collections: Collection[]; alerts: Alert[];
  notifications: Notification[]; activity: Activity[];
  hidden: string[]; dismissedDeadlines: string[];
  feedback: { slug: string; type: "hide" | "not-interested" | "report-mismatch"; at: string }[];
  matchMeta: { profileVersion: string; opportunityVersion: string; rulesetVersion: string; computedAt: string } | null;
}

const KEY = "gv-personal-v1";
const LEGACY_KEY = "globalvista-saved";
export const PERSONAL_EVENT = "gv-personal-changed";

const empty = (): PersonalStore => ({
  saved: [], collections: [], alerts: [], notifications: [], activity: [],
  hidden: [], dismissedDeadlines: [], feedback: [], matchMeta: null,
});

export function readPersonal(): PersonalStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...(JSON.parse(raw) as PersonalStore) };
    // Migrate Module 01/02 legacy saved list.
    const legacy = localStorage.getItem(LEGACY_KEY);
    const store = empty();
    if (legacy) {
      const items = JSON.parse(legacy) as { type: SavedType; slug: string; title: string; href: string; savedAt: string }[];
      store.saved = items.map((i) => ({
        id: `${i.type}:${i.slug}`, type: i.type, slug: i.slug, title: i.title, href: i.href,
        savedAt: i.savedAt, updatedAt: i.savedAt, deadlineSnapshot: null,
        note: "", status: "interested" as PersonalStatus, collectionIds: [], reminderAt: null,
      }));
      localStorage.setItem(KEY, JSON.stringify(store));
    }
    return store;
  } catch { return empty(); }
}

export function writePersonal(store: PersonalStore) {
  localStorage.setItem(KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(PERSONAL_EVENT));
}

export function logActivity(action: string, item: string, href?: string) {
  const store = readPersonal();
  store.activity = [{ id: `${Date.now()}`, action, item, href, at: new Date().toISOString() },
    ...store.activity].slice(0, 50);
  writePersonal(store);
}

export function notify(type: string, title: string, body: string, href?: string) {
  const store = readPersonal();
  store.notifications = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type, title, body, href, createdAt: new Date().toISOString(), readAt: null },
    ...store.notifications].slice(0, 100);
  writePersonal(store);
}

export function toggleSaved(item: Omit<SavedItem, "id" | "savedAt" | "updatedAt" | "note" | "status" | "collectionIds" | "reminderAt">): boolean {
  const store = readPersonal();
  const id = `${item.type}:${item.slug}`;
  const exists = store.saved.some((s) => s.id === id);
  if (exists) {
    store.saved = store.saved.filter((s) => s.id !== id);
  } else {
    store.saved = [{ ...item, id, savedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      note: "", status: "interested", collectionIds: [], reminderAt: null }, ...store.saved];
  }
  writePersonal(store);
  logActivity(exists ? "Removed from saved" : "Saved", item.title, item.href);
  return !exists;
}

export const isSaved = (type: SavedType, slug: string) =>
  readPersonal().saved.some((s) => s.id === `${type}:${slug}`);

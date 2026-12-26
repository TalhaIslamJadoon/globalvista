"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { scholarships } from "@/lib/data/scholarships";
import { uid } from "@/lib/account";
import {
  PERSONAL_EVENT, logActivity, readPersonal, writePersonal,
  type PersonalStatus, type SavedItem,
} from "@/lib/personal";
import { DeadlineBadge, StatusBadge } from "./ui";
import { SignInPrompt, useAccount } from "./Dashboard";
import { downloadIcs } from "./Leads";

const TABS = ["All saved", "Scholarships", "Courses", "Universities", "Jobs", "Other"] as const;
const STATUSES: { code: PersonalStatus; label: string }[] = [
  { code: "interested", label: "Interested" }, { code: "researching", label: "Researching" },
  { code: "preparing", label: "Preparing" }, { code: "applied", label: "Applied" },
  { code: "not-pursuing", label: "Not pursuing" },
];
const tabType = (tab: string) =>
  tab === "Scholarships" ? "Scholarship" : tab === "Courses" ? "Course"
  : tab === "Universities" ? "University" : null;

/** SAVE-001/002: tabs, search, filters, sorts, collections, notes, status, bulk. */
export function SavedClient() {
  const { account, ready } = useAccount();
  const [store, setStore] = useState<ReturnType<typeof readPersonal> | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>("All saved");
  const [query, setQuery] = useState("");
  const [collectionFilter, setCollectionFilter] = useState("");
  const [sort, setSort] = useState("recent");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [newCollection, setNewCollection] = useState("");
  const [bulkCollection, setBulkCollection] = useState("");

  useEffect(() => {
    const sync = () => setStore(readPersonal());
    sync();
    window.addEventListener(PERSONAL_EVENT, sync);
    return () => window.removeEventListener(PERSONAL_EVENT, sync);
  }, []);

  const items = useMemo(() => {
    if (!store) return [];
    let list = [...store.saved];
    const type = tabType(tab);
    if (type) list = list.filter((i) => i.type === type);
    if (tab === "Jobs") list = [];
    if (tab === "Other") list = list.filter((i) => ["Country", "Guide"].includes(i.type));
    if (collectionFilter) list = list.filter((i) => i.collectionIds.includes(collectionFilter));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((i) => [i.title, i.provider ?? "", i.country ?? ""].join(" ").toLowerCase().includes(q));
    }
    const deadlineOf = (i: SavedItem) =>
      scholarships.find((s) => s.slug === i.slug)?.deadline ?? "9999-12-31";
    list.sort((a, b) =>
      sort === "deadline" ? (deadlineOf(a) < deadlineOf(b) ? -1 : 1)
      : sort === "title" ? a.title.localeCompare(b.title)
      : sort === "updated" ? (a.updatedAt < b.updatedAt ? 1 : -1)
      : a.savedAt < b.savedAt ? 1 : -1);
    return list;
  }, [store, tab, query, collectionFilter, sort]);

  if (!ready || !store) return <p className="text-muted">Loading your saved opportunities…</p>;
  if (!account) return <SignInPrompt title="Saved opportunities need an account" next="/saved" />;

  const mutate = (fn: (s: ReturnType<typeof readPersonal>) => void) => {
    const next = readPersonal();
    fn(next);
    writePersonal(next);
  };
  const patchItem = (id: string, fn: (i: SavedItem) => void) =>
    mutate((s) => { const i = s.saved.find((x) => x.id === id); if (i) { fn(i); i.updatedAt = new Date().toISOString(); } });

  const shareText = encodeURIComponent(
    `My GlobalVista saved opportunities:\n${store.saved.map((i) => `• ${i.title}`).join("\n")}`);
  const exportSelected = () => {
    const data = store.saved.filter((i) => selected.size === 0 || selected.has(i.id));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "globalvista-saved.json"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Saved categories">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t ? "bg-global-blue text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="saved-search" className="mb-1 block text-sm font-semibold text-ink">Search saved</label>
          <input id="saved-search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, provider or country" className="input" />
        </div>
        <div>
          <label htmlFor="saved-collection" className="mb-1 block text-sm font-semibold text-ink">Collection</label>
          <select id="saved-collection" value={collectionFilter} onChange={(e) => setCollectionFilter(e.target.value)} className="input">
            <option value="">All collections</option>
            {store.collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="saved-sort" className="mb-1 block text-sm font-semibold text-ink">Sort by</label>
          <select id="saved-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="input">
            <option value="recent">Recently saved</option>
            <option value="deadline">Deadline soonest</option>
            <option value="title">Title</option>
            <option value="updated">Recently updated</option>
          </select>
        </div>
      </div>

      {/* Collections management */}
      <section className="card mt-5 p-5" aria-label="Collections">
        <h2 className="t-h5 text-navy-950">Collections <span className="text-sm font-medium text-muted">(private by default — never shown to providers)</span></h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-surface px-3 py-1.5 text-sm font-medium">All saved ({store.saved.length})</span>
          {store.collections.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-navy-950">
              {c.name} ({store.saved.filter((i) => i.collectionIds.includes(c.id)).length})
              <button type="button" aria-label={`Rename collection ${c.name}`} className="px-1 text-global-blue"
                onClick={() => {
                  const name = window.prompt("Rename collection", c.name);
                  if (name?.trim()) mutate((s) => { const col = s.collections.find((x) => x.id === c.id); if (col) col.name = name.trim(); });
                }}>✎</button>
              <button type="button" aria-label={`Delete collection ${c.name}`} className="px-1 text-error"
                onClick={() => {
                  const keep = window.confirm(
                    `Delete collection "${c.name}"?\n\nOK = keep its items in All saved.\nCancel = also remove those saved items.`);
                  mutate((s) => {
                    if (!keep) s.saved = s.saved.filter((i) => !i.collectionIds.includes(c.id));
                    else s.saved.forEach((i) => { i.collectionIds = i.collectionIds.filter((x) => x !== c.id); });
                    s.collections = s.collections.filter((x) => x.id !== c.id);
                  });
                  logActivity("Deleted collection", c.name);
                }}>✕</button>
            </span>
          ))}
        </div>
        <form className="mt-3 flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!newCollection.trim()) return;
          mutate((s) => s.collections.push({ id: uid(), name: newCollection.trim(), description: "",
            visibility: "private", createdAt: new Date().toISOString() }));
          logActivity("Created collection", newCollection.trim());
          setNewCollection("");
        }}>
          <label htmlFor="new-collection" className="sr-only">New collection name</label>
          <input id="new-collection" value={newCollection} onChange={(e) => setNewCollection(e.target.value)}
            placeholder="New collection, e.g. Apply in January" className="input flex-1" />
          <button type="submit" className="btn-secondary shrink-0">Create collection</button>
        </form>
      </section>

      {/* Bulk actions */}
      {store.saved.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-ink">{selected.size} selected</span>
          <select aria-label="Move selected to collection" value={bulkCollection}
            onChange={(e) => setBulkCollection(e.target.value)} className="input !w-auto">
            <option value="">Move to collection…</option>
            {store.collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2" disabled={!bulkCollection || selected.size === 0}
            onClick={() => mutate((s) => s.saved.forEach((i) => {
              if (selected.has(i.id) && !i.collectionIds.includes(bulkCollection)) i.collectionIds.push(bulkCollection);
            }))}>Move</button>
          <button type="button" className="min-h-[44px] px-3 font-semibold text-error disabled:opacity-40" disabled={selected.size === 0}
            onClick={() => { mutate((s) => { s.saved = s.saved.filter((i) => !selected.has(i.id)); }); setSelected(new Set()); }}>
            Remove selected</button>
          <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2" onClick={exportSelected}>
            Export {selected.size ? "selected" : "all"} (JSON)</button>
          <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2"
            onClick={() => downloadIcs(store.saved
              .map((i) => ({ i, s: scholarships.find((x) => x.slug === i.slug) }))
              .filter((x) => x.s?.deadline)
              .map((x) => ({ title: `Deadline: ${x.i.title}`, date: x.s!.deadline!,
                description: `Apply officially: ${x.s!.applyUrl}` })))}>
            📅 Export deadlines (.ics)</button>
          <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-success px-4 py-2 font-semibold text-white hover:brightness-110">
            Share on WhatsApp</a>
        </div>
      )}

      {items.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <h2 className="t-h5 text-navy-950">{tab === "Jobs" ? "No saved jobs yet" : "Nothing here yet"}</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-600">
            {tab === "Jobs"
              ? "Verified job listings arrive in a later phase — we never invent listings. Save scholarships and courses meanwhile."
              : query || collectionFilter
                ? "No saved items match this search/filter. Clear them to see everything."
                : "Save opportunities to compare and revisit them later, with notes, statuses and deadline tracking."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {(query || collectionFilter) && (
              <button type="button" className="btn-secondary" onClick={() => { setQuery(""); setCollectionFilter(""); }}>Clear filters</button>
            )}
            <Link href="/scholarships" className="btn-primary">Find opportunities</Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {items.map((i) => {
            const sch = i.type === "Scholarship" ? scholarships.find((s) => s.slug === i.slug) : undefined;
            const deadlineChanged = sch && i.deadlineSnapshot !== null && sch.deadline !== i.deadlineSnapshot;
            return (
              <article key={i.id} className="card p-5">
                <div className="flex items-start gap-3">
                  <input type="checkbox" aria-label={`Select ${i.title}`} checked={selected.has(i.id)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[#155EEF]"
                    onChange={(e) => setSelected((prev) => {
                      const next = new Set(prev);
                      if (e.target.checked) next.add(i.id); else next.delete(i.id);
                      return next;
                    })} />
                  <div className="min-w-0 flex-1">
                    <h3 className="t-h5 text-navy-950"><Link href={i.href} className="hover:text-global-blue">{i.title}</Link></h3>
                    <p className="text-sm text-muted">
                      {i.type}{i.provider ? ` · ${i.provider}` : ""}{i.country ? ` · ${i.country}` : ""}
                      {" "}· saved {new Date(i.savedAt).toLocaleDateString("en-GB")}
                    </p>
                    {sch && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <StatusBadge s={sch} />
                        {sch.deadline && <DeadlineBadge deadline={sch.deadline} />}
                      </div>
                    )}
                    {deadlineChanged && (
                      <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs font-medium text-amber-900">
                        ⚠ Deadline changed since you saved it: was {i.deadlineSnapshot ?? "not published"},
                        now {sch!.deadline ?? "not published"} (source checked {sch!.lastVerified}).
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`status-${i.id}`} className="mb-1 block text-xs font-semibold text-ink">My status</label>
                    <select id={`status-${i.id}`} value={i.status} className="input"
                      onChange={(e) => patchItem(i.id, (x) => { x.status = e.target.value as PersonalStatus; })}>
                      {STATUSES.map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`reminder-${i.id}`} className="mb-1 block text-xs font-semibold text-ink">Reminder date</label>
                    <input id={`reminder-${i.id}`} type="date" className="input"
                      value={i.reminderAt ? i.reminderAt.slice(0, 10) : ""}
                      onChange={(e) => patchItem(i.id, (x) => { x.reminderAt = e.target.value ? new Date(e.target.value).toISOString() : null; })} />
                  </div>
                </div>
                <div className="mt-3">
                  <label htmlFor={`note-${i.id}`} className="mb-1 block text-xs font-semibold text-ink">
                    Private note <span className="font-normal text-muted">(only you — never shown to providers)</span>
                  </label>
                  <textarea id={`note-${i.id}`} rows={2} value={i.note} className="input"
                    placeholder="Documents to prepare, questions to ask…"
                    onChange={(e) => patchItem(i.id, (x) => { x.note = e.target.value; })} />
                </div>
                {store.collections.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {store.collections.map((c) => {
                      const inCol = i.collectionIds.includes(c.id);
                      return (
                        <button key={c.id} type="button" aria-pressed={inCol}
                          onClick={() => patchItem(i.id, (x) => {
                            x.collectionIds = inCol ? x.collectionIds.filter((y) => y !== c.id) : [...x.collectionIds, c.id];
                          })}
                          className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold ${
                            inCol ? "bg-global-blue text-white" : "border border-line text-muted hover:border-global-blue"}`}>
                          {inCol ? "✓ " : "+ "}{c.name}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
                  <Link href={i.href} className="text-global-blue hover:underline">Open</Link>
                  {sch && <Link href="/compare" className="text-global-blue hover:underline">Compare destinations</Link>}
                  <button type="button" className="text-error hover:underline"
                    onClick={() => { mutate((s) => { s.saved = s.saved.filter((x) => x.id !== i.id); }); logActivity("Removed from saved", i.title); }}>
                    Remove</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

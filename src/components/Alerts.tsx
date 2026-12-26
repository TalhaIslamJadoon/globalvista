"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { scholarships } from "@/lib/data/scholarships";
import { scholarshipStatus } from "@/lib/types";
import { uid } from "@/lib/account";
import { PERSONAL_EVENT, logActivity, readPersonal, writePersonal, type Alert } from "@/lib/personal";
import { DeadlineBadge } from "./ui";
import { SignInPrompt, useAccount } from "./Dashboard";

const daysLeft = (iso: string) => Math.ceil((new Date(iso + "T23:59:59").getTime() - Date.now()) / 86400000);

/** ALERT-001..004: alerts, deadline centre, notification inbox (local-first). */
export function AlertsCentre() {
  const { account, ready } = useAccount();
  const [store, setStore] = useState<ReturnType<typeof readPersonal> | null>(null);
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Scholarship");
  const [destination, setDestination] = useState("");
  const [frequency, setFrequency] = useState<Alert["frequency"]>("weekly");

  useEffect(() => {
    const sync = () => setStore(readPersonal());
    sync();
    window.addEventListener(PERSONAL_EVENT, sync);
    return () => window.removeEventListener(PERSONAL_EVENT, sync);
  }, []);

  if (!ready || !store) return <div className="gv-container py-14"><p className="text-muted">Loading alerts…</p></div>;
  if (!account) return <SignInPrompt title="Alerts & deadlines need an account" next="/alerts" />;

  const mutate = (fn: (s: ReturnType<typeof readPersonal>) => void) => {
    const next = readPersonal(); fn(next); writePersonal(next);
  };

  const tracked = store.saved
    .filter((i) => i.type === "Scholarship")
    .map((i) => ({ item: i, s: scholarships.find((x) => x.slug === i.slug) }))
    .filter((x) => x.s);
  const upcoming = tracked.filter((x) => x.s!.deadline && daysLeft(x.s!.deadline) > 30);
  const dueSoon = tracked.filter((x) => x.s!.deadline && daysLeft(x.s!.deadline) >= 0 && daysLeft(x.s!.deadline) <= 30);
  const closed = tracked.filter((x) => scholarshipStatus(x.s!) === "closed");
  const changed = tracked.filter((x) => x.item.deadlineSnapshot !== null && x.s!.deadline !== x.item.deadlineSnapshot);
  const unread = store.notifications.filter((n) => !n.readAt).length;

  const deadlineGroup = (title: string, rows: typeof tracked, empty: string) => (
    <section className="card p-5" aria-label={title}>
      <h3 className="font-bold text-navy-950">{title} <span className="text-sm font-medium text-muted">({rows.length})</span></h3>
      {rows.length === 0 ? <p className="mt-2 text-sm text-slate-600">{empty}</p> : (
        <ul className="mt-3 space-y-3">
          {rows.map(({ item, s }) => (
            <li key={item.id} className="border-b border-line pb-3 last:border-0">
              <Link href={item.href} className="font-semibold text-ink hover:text-global-blue">{item.title}</Link>
              <p className="text-sm text-muted">
                {s!.deadline ? `Deadline ${s!.deadline} · ${daysLeft(s!.deadline)} days remaining` : "No fixed deadline published"}
                {item.reminderAt && ` · reminder ${item.reminderAt.slice(0, 10)}`}
              </p>
              {item.deadlineSnapshot !== null && s!.deadline !== item.deadlineSnapshot && (
                <p className="mt-1 text-xs font-medium text-amber-800">
                  Changed: was {item.deadlineSnapshot ?? "not published"} → now {s!.deadline ?? "not published"}
                  {" "}(source: {s!.sourceLabel}, checked {s!.lastVerified})
                </p>
              )}
              {s!.deadline && <div className="mt-1"><DeadlineBadge deadline={s!.deadline} /></div>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="gv-container py-8">
      <h1 className="t-h2 text-navy-950">Alerts & Deadlines</h1>
      <p className="mt-1 max-w-2xl text-slate-600">
        In-app alerts work now on this device. Email and push channels activate with the accounts launch —
        we never fake sending. Immediate alerts for critical changes are a backend-phase feature.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* ALERT-002 create + ALERT-001 list */}
        <section className="card p-6" aria-label="Your alerts">
          <h2 className="t-h5 text-navy-950">Create an alert from a search</h2>
          <form className="mt-4 space-y-3" onSubmit={(e) => {
            e.preventDefault();
            const alert: Alert = {
              id: uid(), name: name.trim() || `${category} in ${destination || "anywhere"}${query ? `: ${query}` : ""}`,
              query, category, destination, frequency, active: frequency !== "off",
              createdAt: new Date().toISOString(), lastSentAt: null,
            };
            mutate((s) => {
              s.alerts = [alert, ...s.alerts];
              s.notifications = [{ id: uid(), type: "alert-created", title: `Alert created: ${alert.name}`,
                body: `Frequency: ${alert.frequency}. In-app only until accounts launch.`,
                createdAt: new Date().toISOString(), readAt: null }, ...s.notifications];
            });
            logActivity("Created alert", alert.name);
            setName(""); setQuery("");
          }}>
            <div>
              <label htmlFor="alert-name" className="mb-1 block text-sm font-semibold text-ink">Alert name</label>
              <input id="alert-name" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Master's scholarships in Germany" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="alert-query" className="mb-1 block text-sm font-semibold text-ink">Keyword</label>
                <input id="alert-query" value={query} onChange={(e) => setQuery(e.target.value)} className="input" placeholder="Optional" />
              </div>
              <div>
                <label htmlFor="alert-category" className="mb-1 block text-sm font-semibold text-ink">Category</label>
                <select id="alert-category" value={category} onChange={(e) => setCategory(e.target.value)} className="input">
                  {["Scholarship", "Study", "Job", "Visa", "Travel", "Business"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="alert-destination" className="mb-1 block text-sm font-semibold text-ink">Destination</label>
                <input id="alert-destination" value={destination} onChange={(e) => setDestination(e.target.value)} className="input" placeholder="Anywhere" />
              </div>
              <div>
                <label htmlFor="alert-frequency" className="mb-1 block text-sm font-semibold text-ink">Frequency</label>
                <select id="alert-frequency" value={frequency} onChange={(e) => setFrequency(e.target.value as Alert["frequency"])} className="input">
                  <option value="daily">Daily digest</option>
                  <option value="weekly">Weekly digest</option>
                  <option value="off">Off</option>
                </select>
                <p className="mt-1 text-xs text-muted">Immediate alerts arrive with the backend phase.</p>
              </div>
            </div>
            <button type="submit" className="btn-primary">Create alert</button>
          </form>

          <h3 className="mt-7 font-bold text-navy-950">Your alerts ({store.alerts.length})</h3>
          {store.alerts.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No alerts yet. Create one above and new matching opportunities will surface here.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {store.alerts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 last:border-0">
                  <div>
                    <p className="font-semibold text-ink">{a.name}</p>
                    <p className="text-sm text-muted">
                      {a.category}{a.destination ? ` · ${a.destination}` : ""}{a.query ? ` · “${a.query}”` : ""}
                      {" "}· {a.frequency} · in-app · last sent: {a.lastSentAt ?? "never (preview)"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex min-h-[44px] items-center gap-2 text-sm font-medium">
                      <input type="checkbox" checked={a.active} className="h-5 w-5 accent-[#155EEF]"
                        onChange={(e) => mutate((s) => { const x = s.alerts.find((y) => y.id === a.id); if (x) x.active = e.target.checked; })} />
                      Active
                    </label>
                    <button type="button" className="min-h-[44px] px-2 text-sm font-semibold text-error"
                      onClick={() => mutate((s) => { s.alerts = s.alerts.filter((x) => x.id !== a.id); })}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ALERT-004 inbox */}
        <section className="card p-6" aria-label="Notification inbox">
          <div className="flex items-center justify-between">
            <h2 className="t-h5 text-navy-950">Notification inbox {unread > 0 && <span className="rounded-full bg-global-blue px-2 py-0.5 text-xs font-bold text-white">{unread} unread</span>}</h2>
            {store.notifications.length > 0 && (
              <button type="button" className="min-h-[44px] text-sm font-semibold text-global-blue hover:underline"
                onClick={() => mutate((s) => s.notifications.forEach((n) => { n.readAt = n.readAt ?? new Date().toISOString(); }))}>
                Mark all read</button>
            )}
          </div>
          {store.notifications.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Nothing yet. Alert confirmations, reminders and deadline changes will appear here.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {store.notifications.slice(0, 15).map((n) => (
                <li key={n.id} className={`rounded-xl p-3 ${n.readAt ? "bg-white" : "bg-blue-50"}`}>
                  <p className="font-semibold text-ink">{n.readAt ? "" : "● "}{n.title}</p>
                  <p className="text-sm text-slate-600">{n.body}</p>
                  <p className="mt-1 text-xs text-muted">{new Date(n.createdAt).toLocaleString("en-GB")}</p>
                  <div className="mt-1 flex gap-3 text-sm font-semibold">
                    {n.href && <Link href={n.href} className="text-global-blue hover:underline">Open</Link>}
                    {!n.readAt && (
                      <button type="button" className="text-global-blue hover:underline"
                        onClick={() => mutate((s) => { const x = s.notifications.find((y) => y.id === n.id); if (x) x.readAt = new Date().toISOString(); })}>
                        Mark read</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* ALERT-003 deadline centre */}
      <h2 className="t-h4 mt-10 text-navy-950">Deadline centre</h2>
      <p className="mt-1 text-sm text-slate-600">From your saved scholarships, compared against the deadline snapshot taken when you saved each one.</p>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        {deadlineGroup("Due soon (≤30 days)", dueSoon, "Nothing due in the next 30 days.")}
        {deadlineGroup("Upcoming", upcoming, "No later deadlines tracked. Save a scholarship to track it.")}
        {deadlineGroup("Changed since saved", changed, "No deadline changes detected for your saved items.")}
        {deadlineGroup("Closed", closed, "None of your saved scholarships have closed.")}
      </div>
    </div>
  );
}

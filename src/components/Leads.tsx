"use client";
import Link from "next/link";
import { useState } from "react";
import { WHATSAPP } from "@/lib/types";
import { uid } from "@/lib/account";
import { ShareButtons } from "./Legal";

export interface Lead {
  id: string; name: string; whatsapp: string; goal: string; destination: string;
  message: string; context: string; status: "new" | "contacted" | "converted" | "lost";
  at: string;
}
export const readLeads = (): Lead[] => {
  try { return JSON.parse(localStorage.getItem("gv-leads") ?? "[]") as Lead[]; } catch { return []; }
};

/**
 * Lead funnel: free information stays free; optional personal guidance is
 * Rs 25,000/student, stated upfront, no guarantee. Leads stored locally in
 * preview with export; WhatsApp handoff is immediate.
 */
export function GuidanceCTA({ context }: { context: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", whatsapp: "", goal: "Study abroad", destination: "", message: "" });
  const [done, setDone] = useState(false);
  const labelCls = "mb-1 block text-sm font-semibold text-ink";
  const waText = encodeURIComponent(
    `Assalam o Alaikum, I need free guidance about ${context}.` +
    (form.name ? ` My name is ${form.name}.` : "") +
    (form.destination ? ` Destination: ${form.destination}.` : "") +
    (form.message ? ` ${form.message}` : ""));
  return (
    <section className="card mt-8 p-6" aria-label="Free guidance">
      <h2 className="t-h5 text-navy-950">Free guidance on WhatsApp</h2>
      <p className="mt-1 text-sm text-slate-600">
        Questions about <strong>{context}</strong>? Guidance chat is free. If you want full personal
        application support, it is <strong>Rs 25,000 per student</strong>, stated upfront — information
        on GlobalVista itself is never charged for, and no outcome is guaranteed.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a href={`${WHATSAPP}?text=${waText}`} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-success px-5 py-2.5 font-semibold text-white hover:brightness-110">
          WhatsApp guidance</a>
        <button type="button" className="btn-secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Hide lead form" : "Request a callback"}</button>
        <Link href="/book-guidance" className="btn-secondary">Book free guidance call</Link>
      </div>
      {open && (done ? (
        <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
          ✓ Request saved. We will contact you on WhatsApp — or message us now for a faster reply.
        </p>
      ) : (
        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(e) => {
          e.preventDefault();
          const lead: Lead = { id: uid(), ...form, context, status: "new", at: new Date().toISOString() };
          localStorage.setItem("gv-leads", JSON.stringify([lead, ...readLeads()]));
          setDone(true);
        }}>
          <div>
            <label htmlFor="lead-name" className={labelCls}>Your name</label>
            <input id="lead-name" required value={form.name} className="input"
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label htmlFor="lead-wa" className={labelCls}>WhatsApp number</label>
            <input id="lead-wa" required type="tel" value={form.whatsapp} className="input" placeholder="+92 3xx xxxxxxx"
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
          </div>
          <div>
            <label htmlFor="lead-goal" className={labelCls}>Goal</label>
            <select id="lead-goal" value={form.goal} className="input"
              onChange={(e) => setForm({ ...form, goal: e.target.value })}>
              {["Study abroad", "Scholarships / funding", "International jobs", "Visa / immigration", "Travel", "Business", "Hajj / Umrah"].map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="lead-dest" className={labelCls}>Preferred destination</label>
            <input id="lead-dest" value={form.destination} className="input"
              onChange={(e) => setForm({ ...form, destination: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="lead-msg" className={labelCls}>Message</label>
            <textarea id="lead-msg" rows={3} value={form.message} className="input"
              onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary">Send request</button>
            <p className="mt-2 text-xs text-muted">Stored on this device in preview and handed over via WhatsApp; never sold or shared.</p>
          </div>
        </form>
      ))}
      <div className="mt-4"><ShareButtons title={context} path={typeof window !== "undefined" ? window.location.pathname : "/"} /></div>
      <p className="mt-3 text-xs text-muted">
        Referral rewards (“Share & Earn”) are coming soon — not yet operational, so no payout is promised today.
      </p>
    </section>
  );
}

/** .ics calendar export for deadlines (saved items, matches, single records). */
export function downloadIcs(events: { title: string; date: string; description: string }[], filename = "globalvista-deadlines.ics") {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const body = events.map((e, i) => [
    "BEGIN:VEVENT",
    `UID:globalvista-${i}-${e.date}@globalvista.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${e.date.replace(/-/g, "")}`,
    `SUMMARY:${e.title.replace(/\n/g, " ")}`,
    `DESCRIPTION:${e.description.replace(/\n/g, " ")}`,
    "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:Deadline in 7 days", "END:VALARM",
    "END:VEVENT",
  ].join("\r\n")).join("\r\n");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GlobalVista//Deadlines//EN", body, "END:VCALENDAR"].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function AddToCalendar({ title, date, description }: { title: string; date: string; description: string }) {
  return (
    <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm"
      onClick={() => downloadIcs([{ title: `Deadline: ${title}`, date, description }], "globalvista-deadline.ics")}>
      📅 Add to calendar (.ics)</button>
  );
}

export function DigestCapture() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return done ? (
    <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
      ✓ You are on the list. The weekly email digest is launching soon — until then, this page and the
      in-app alerts inbox carry the same updates.
    </p>
  ) : (
    <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => {
      e.preventDefault();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
      const list = JSON.parse(localStorage.getItem("gv-digest-emails") ?? "[]") as string[];
      localStorage.setItem("gv-digest-emails", JSON.stringify([...new Set([...list, email])]));
      setDone(true);
    }}>
      <label htmlFor="digest-email" className="sr-only">Email for weekly deadline digest</label>
      <input id="digest-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com" className="input flex-1" />
      <button type="submit" className="btn-primary shrink-0">Get the weekly digest</button>
    </form>
  );
}

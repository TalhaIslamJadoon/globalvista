import { scholarships } from "@/lib/data/scholarships";
import { programmes } from "@/lib/data/programmes";
import { lifecycleState, LIFECYCLE_LABEL, SITE_URL } from "@/lib/types";

/** Module 19 — RSS of newly opened + closing-soon opportunities,
 * generated from the one verified dataset. Real and working today. */
export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const items = [
    ...scholarships
      .filter((s) => ["open", "closing-soon", "urgent"].includes(lifecycleState(s)))
      .sort((a, b) => (a.deadline ?? "9999") < (b.deadline ?? "9999") ? -1 : 1)
      .slice(0, 20)
      .map((s) => ({
        title: `${s.name} — ${LIFECYCLE_LABEL[lifecycleState(s)]}${s.deadline ? ` (deadline ${s.deadline})` : ""}`,
        link: `${SITE_URL}/scholarships/${s.slug}`,
        desc: `${s.destination} • ${s.fullyFunded ? "Fully funded" : "Partial funding"} • Source: ${s.sourceLabel} • Verified ${s.lastVerified}`,
        date: s.lastVerified,
      })),
    ...programmes.map((p) => ({
      title: `${p.name} — ${p.type}`,
      link: `${SITE_URL}/volunteering`,
      desc: `${p.provider} • ${p.deadlineNote} • Source: ${p.sourceLabel} • Verified ${p.lastVerified}`,
      date: p.lastVerified,
    })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>GlobalVista — Newly Opened &amp; Closing Soon</title>
<link>${SITE_URL}</link>
<description>Verified scholarships and programmes with official sources. No guarantees — always confirm on the official site.</description>
<language>en</language>
${items.map((i) => `<item><title>${esc(i.title)}</title><link>${esc(i.link)}</link><guid>${esc(i.link)}</guid><description>${esc(i.desc)}</description><pubDate>${new Date(i.date).toUTCString()}</pubDate></item>`).join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}

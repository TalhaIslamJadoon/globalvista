/**
 * Auto-Update Engine — source monitor (Node/TypeScript, no Python).
 *
 * Reads scripts/sources.json (official scholarship/admissions watchlist),
 * checks each URL politely (browser UA, 1.5s spacing, robots.txt honoured
 * for webpage sources), records HTTP status, redirect target, title and a
 * content hash vs the previous snapshot, and writes:
 *   - data-health.json   (machine-readable report)
 *   - review-queue.json  (Discovered/changed items for HUMAN approval)
 *
 * It NEVER edits published facts and NEVER auto-publishes. RSS/Atom and
 * official API sources are ingested as Discovered drafts, deduped by URL.
 *
 * Run:  npx tsx scripts/check-sources.ts     (or node --experimental-strip-types)
 * Schedule: .github/workflows/data-update.yml (daily, report-only).
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const UA = "Mozilla/5.0 (compatible; GlobalVistaSourceMonitor/1.0; +https://globalvista.example.com/about/verification)";

interface WatchSource {
  id: string; name: string; kind: string; sourceType: "webpage" | "rss" | "api";
  url: string; cadenceDays: number;
}
interface CheckResult {
  id: string; name: string; kind: string; url: string; checkedAt: string;
  status: number | null; finalUrl: string | null; title: string | null;
  contentHash: string | null; outcome: "ok" | "changed" | "broken" | "moved" | "blocked-by-robots" | "error";
  detail: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function robotsAllows(url: string): Promise<boolean> {
  try {
    const origin = new URL(url).origin;
    const res = await fetch(`${origin}/robots.txt`, { headers: { "user-agent": UA } });
    if (!res.ok) return true;
    const text = await res.text();
    const path = new URL(url).pathname;
    let applies = false;
    for (const line of text.split("\n")) {
      const [key, ...rest] = line.split(":");
      const value = rest.join(":").trim();
      if (/^user-agent$/i.test(key.trim())) applies = value === "*";
      if (applies && /^disallow$/i.test(key.trim()) && value && path.startsWith(value)) return false;
    }
    return true;
  } catch { return true; }
}

async function checkSource(src: WatchSource, previous: Map<string, CheckResult>): Promise<CheckResult> {
  const base: CheckResult = {
    id: src.id, name: src.name, kind: src.kind, url: src.url,
    checkedAt: new Date().toISOString(), status: null, finalUrl: null,
    title: null, contentHash: null, outcome: "error", detail: "",
  };
  if (src.sourceType === "webpage" && !(await robotsAllows(src.url))) {
    return { ...base, outcome: "blocked-by-robots", detail: "robots.txt disallows this path — manual check only." };
  }
  try {
    const res = await fetch(src.url, { headers: { "user-agent": UA }, redirect: "follow" });
    const body = await res.text();
    const title = body.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? null;
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 16);
    const prev = previous.get(src.id);
    let outcome: CheckResult["outcome"] = "ok";
    let detail = "Reachable, unchanged since last snapshot.";
    if (!res.ok) { outcome = "broken"; detail = `HTTP ${res.status}`; }
    else if (res.url !== src.url) { outcome = "moved"; detail = `Redirects to ${res.url} — update registry after review.`; }
    else if (prev?.contentHash && prev.contentHash !== hash) {
      outcome = "changed";
      detail = "Content changed since last snapshot — possible new cycle/intake. Human review required before publishing anything.";
    }
    return { ...base, status: res.status, finalUrl: res.url, title, contentHash: hash, outcome, detail };
  } catch (err) {
    return { ...base, outcome: "broken", detail: err instanceof Error ? err.message : String(err) };
  }
}

/** RSS/Atom ingestion → Discovered drafts (deduped by item URL). */
async function ingestFeed(src: WatchSource): Promise<{ title: string; link: string; date: string | null }[]> {
  const res = await fetch(src.url, { headers: { "user-agent": UA } });
  if (!res.ok) return [];
  const xml = await res.text();
  const items = [...xml.matchAll(/<(?:item|entry)>([\s\S]*?)<\/(?:item|entry)>/g)].map((m) => {
    const block = m[1];
    const title = block.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)?.[1]?.trim() ?? "";
    const link = block.match(/<link[^>]*href="([^"]+)"/)?.[1]
      ?? block.match(/<link>([^<]+)<\/link>/)?.[1] ?? "";
    const date = block.match(/<(?:pubDate|updated|published)>([^<]+)</)?.[1] ?? null;
    return { title, link: link.trim(), date };
  }).filter((i) => i.title && i.link);
  return [...new Map(items.map((i) => [i.link, i])).values()];
}

async function main() {
  const registry = JSON.parse(readFileSync(join(here, "sources.json"), "utf8")) as { sources: WatchSource[] };
  const healthPath = join(here, "..", "data-health.json");
  const previous = new Map<string, CheckResult>();
  if (existsSync(healthPath)) {
    try {
      const prev = JSON.parse(readFileSync(healthPath, "utf8")) as { results: CheckResult[] };
      for (const r of prev.results) previous.set(r.id, r);
    } catch { /* first run */ }
  }

  const results: CheckResult[] = [];
  const reviewQueue: unknown[] = [];
  for (const src of registry.sources) {
    const result = await checkSource(src, previous);
    results.push(result);
    console.log(`${result.outcome.padEnd(18)} ${src.name} — ${result.detail}`);
    if (["changed", "broken", "moved"].includes(result.outcome)) {
      reviewQueue.push({ type: "source-change", sourceId: src.id, kind: src.kind,
        outcome: result.outcome, detail: result.detail, url: src.url,
        status: "Awaiting review", detectedAt: result.checkedAt });
    }
    if (src.sourceType === "rss" || src.sourceType === "api") {
      for (const item of await ingestFeed(src)) {
        reviewQueue.push({ type: "discovered", kind: src.kind, title: item.title,
          sourceUrl: item.link, publishedAt: item.date, status: "Discovered",
          detectedAt: new Date().toISOString(),
          note: "Draft only — verify against official source before publishing." });
      }
    }
    await sleep(1500); // polite rate limiting
  }

  const summary = {
    checkedAt: new Date().toISOString(),
    total: results.length,
    ok: results.filter((r) => r.outcome === "ok").length,
    changed: results.filter((r) => r.outcome === "changed").length,
    broken: results.filter((r) => r.outcome === "broken").length,
    moved: results.filter((r) => r.outcome === "moved").length,
    blockedByRobots: results.filter((r) => r.outcome === "blocked-by-robots").length,
    reviewQueueItems: reviewQueue.length,
  };
  writeFileSync(healthPath, JSON.stringify({ summary, results }, null, 2));
  writeFileSync(join(here, "..", "review-queue.json"), JSON.stringify(reviewQueue, null, 2));
  console.log("\nData health:", JSON.stringify(summary));
  console.log("Wrote data-health.json + review-queue.json (report-only; nothing auto-published).");
}

main().catch((err) => { console.error(err); process.exit(1); });

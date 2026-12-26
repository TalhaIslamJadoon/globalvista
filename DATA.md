# GlobalVista data platform & Auto-Update Engine

> The data platform is the core product; the website is one surface on it.
> Worldwide information is systematically **collected → verified → updated → used**.

## Data pipeline (first-class system)

```mermaid
flowchart LR
  A[Collect<br/>source registry, watchlists,<br/>feeds/APIs, imports,<br/>org submissions, corrections]
  B[Normalize<br/>taxonomy, dedupe,<br/>entity resolution]
  C[Verify<br/>evidence, source priority 1-5,<br/>review queue, verification states]
  D[Publish<br/>versioned records<br/>+ provenance]
  E[Update<br/>lifecycle engine, freshness<br/>cadences, change detection]
  F[Use<br/>website, matching, AI assistant,<br/>alerts/digest, API/RSS, analytics]
  A --> B --> C --> D --> E --> F
  E -. detected change .-> C
```

| Stage | Working now | After deploy | Backend phase |
|---|---|---|---|
| Collect | Seed records, watchlist, org/provider submissions, corrections, CSV import | Daily scheduled source checks | Feed/API ingestion at scale |
| Normalize | Typed taxonomy + entity model in code | — | Entity-resolution service |
| Verify | Source + verified date on every record, review queue (local) | Review queue from checker reports | Multi-editor RBAC workflow |
| Publish | Versioned seed dataset, provenance fields | — | DB-backed publishing |
| Update | Lifecycle auto-flips, staleness, rates refresh | Broken/changed detection | Server monitoring, email alerts |
| Use | Site, matching, assistant, digest, alerts, RSS | — | Public API, webhooks, LLM |

**Provenance on every record:** source(s), evidence link, collected-at,
verified-at, verified-by (role), version, next recheck date — summarised
publicly as "Source • Verified date", full detail in admin/schema.
**Coverage:** country × sector matrix with verified counts + completeness %
at [/coverage](/coverage) and in admin; expansion by demand + source
availability. **Reuse:** one dataset (`src/lib/data/*`) powers every surface;
no page hardcodes opportunity facts outside the data layer.

## Honesty rules (non-negotiable)

- Every published record carries an **official source URL**, **last-verified date** and
  **verification status**. Missing fee = “not published/confirmed”, never free, never 0.
- **Never auto-publish unverified facts.** Automation detects; humans approve.
  Accuracy > speed.
- No scraping against a site's terms or `robots.txt`. Feed ingestion uses only
  official RSS/Atom/API sources. Aggregators are discovery leads (priority class 4),
  community submissions are leads (class 5) — neither is verified fact.
- Coverage is progressive and labelled (“coverage in progress”). “Not listed” never
  means “does not exist”. We never claim worldwide completeness.
- Recognition/accreditation is shown only with accrediting body, jurisdiction and
  evidence; otherwise “Recognition not confirmed”.

## Seed data

Typed TypeScript in `src/lib/data/` (countries, scholarships, universities/courses,
guides), projected into the Module 04 entity model in `src/lib/education.ts`
(institution ≠ campus ≠ programme ≠ offering). `scripts/validate-data.ts` fails the
build loudly if a record lacks a source URL, verified date, or parseable deadline.

To add a record: add it to the relevant seed file with official `sourceUrl`,
`sourceLabel`, `lastVerified` (today), and honest coverage/eligibility text.
Deadlines only when verified from the official source — otherwise `deadline: null`
with a “varies / check official site” note.

## Lifecycle engine (entity-agnostic)

One engine (`lifecycleOf` in `src/lib/types.ts`), per-entity date fields —
scholarships, programme intakes, later jobs/visas/events:

`Upcoming → Open → Closing soon (≤30d) → Urgent (≤7d) → Closed → Archived`

- Computed from real dates on every page load; status flips everywhere
  (homepage, finder default = open/closing-soon, matches, saved, deadline centre).
- Closed is never shown as open; closed items appear only via explicit filter, badged.
- Reopening creates a **new cycle record** linked via `previousCycleSlug` /
  `previousOfferingId`; old deadlines stay visible as history.
- `openedAt` is stamped when a record transitions to Open (checker detection +
  review approval, or a known opening date arriving) and powers **Newly Opened**
  (`/admissions/new`, `/scholarships/new`, dashboard “New for you”).

## What updates automatically today (in the built site)

- Deadline expiry + days-remaining + lifecycle badges everywhere.
- Staleness flags (fees/deadlines cadence 90 days; Module 04 review schedule).
- Exchange rates: free API, 24h cache, bundled dated fallback; original currency
  first, visitor-local approx. second with rate date.
- Saved-item deadline-change detection from save-time snapshots.
- Local in-app notifications for reminders/alerts (email/push at backend phase).

## Scheduled source monitoring (switch on at deploy)

`scripts/check-sources.ts` (Node/TypeScript) reads `scripts/sources.json`
(official scholarship + admissions watchlist), checks each URL politely
(browser UA, 1.5s spacing, robots honoured), records status/redirect/title/
content-hash vs the previous snapshot, and writes `data-health.json` +
`review-queue.json`. RSS/API sources ingest as **Discovered** drafts, deduped
by URL. It never edits published facts.

`.github/workflows/data-update.yml` runs it daily (03:15 UTC) + manual dispatch
and commits only the report files. **To switch on: push the repo to GitHub.**
Until then it is not running live. Backend phase alternative: Cloudflare Cron
Trigger calling the same checker from a Worker (see README).

## Cadences

| Data | Recheck |
|---|---|
| Fees, deadlines, intakes | Before each intake, at least every 90 days |
| Scholarship watchlist portals | 7–14 days |
| Admissions portals | 14 days |
| Institution identity / recognition | Scheduled cycle + regulator alerts |
| Country reference fields | Annually or on official change |
| Exchange rates | 24 hours |

## Adding a source/feed

Add an entry to `scripts/sources.json` (official URL, kind, type
webpage/rss/api, cadence) and mirror it in `src/lib/watchlist.ts` for the admin
board. Only official sources; check robots/terms first.

## Data expansion plan (Pakistani demand first)

Priority order: Italy, Germany, UK, Canada, Australia, Hungary, South Korea,
China, Japan, Türkiye, Malta, Cyprus — then Ireland, Netherlands, Sweden,
Finland, Spain, Portugal, USA, New Zealand.

| Phase | Target verified records |
|---|---|
| Phase 1 (now) | 20 countries · 10 institutions · 11 programmes · 18 scholarships |
| Phase 2 | 25 countries · 60 institutions · 120 programmes · 40 scholarships |
| Phase 3 | 40 countries · 200 institutions · 500 programmes · 100 scholarships |

Sources per country: official education ministry/regulator, national application
portal (Universitaly, UCAS, Studyinfo, uni-assist…), institution admissions pages,
government scholarship authority. Verified coverage % is the metric, not raw count.

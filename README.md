# GlobalVista — Modules 01–20 (local-first platform build)

**Your Gateway to Global Opportunities.** Next.js App Router + TypeScript + Tailwind.
No Python anywhere. Developed by Future AI Technologies.

> **Platform vision (Talha, 26 Dec 2026):** GlobalVista is not just a website.
> It is a platform where worldwide information is systematically **collected,
> verified, updated and used**. The data pipeline is the core product; the
> website is one surface on it. One verified dataset powers search, matching,
> the AI assistant, digest, alerts, RSS/API and admin analytics — no duplicated
> hand-maintained lists. Pipeline detail: [DATA.md](DATA.md). QA evidence:
> [TEST-REPORT.md](TEST-REPORT.md).

## Run locally

```bash
npm install
npm run validate-data   # seed records must carry source + verified date
npm run dev             # http://localhost:3000
npm run build           # production build (must pass clean)
npm test                # Vitest unit tests (17)
npm start -- -p 3100    # then, in another terminal:
npm run test:smoke      # route smoke test (67 routes)
```

Environment: copy `.env.example` → `.env.local`. `NEXT_PUBLIC_SITE_URL` is set only
after Talha approves the production domain. **Do not deploy publicly or buy/register
a domain without Talha's approval.**

## Module status

| Module | Working now (local-first preview) | Activates with backend/deploy |
|---|---|---|
| 01 Design + Homepage | 17-section homepage, design tokens, mega menu, universal search, **33-language UI chrome**, visitor-currency localisation | — |
| 02 Auth + Onboarding + Profile | Register/login/forgot/reset/verify, salted-hash local account, 6-step conditional onboarding, profile (9 tabs, export, delete) | Email verification, Argon2id, HttpOnly sessions, MFA, rate limiting |
| 03 Dashboard + Matching + Saved | Widgets W01–W08, finder/detail/checker, two-stage matching, My Matches, saved/collections, alerts + deadline centre | Email/push alerts, server match runs |
| 04 Education Database | Taxonomy, institution≠campus≠programme≠offering, compare ≤4, corrections, admin preview | Multi-user admin, RBAC, MFA, audit |
| 05 Jobs & Careers | Jobs centre, verified employer portals (UN Careers, EURES, UNV), categories, career matching from skills, CV link, scam warnings | Verified vacancy listings, employer accounts |
| 06 Visa/Immigration | Visa centre per country, preliminary assessment + requirements report, relocation checklist, official links | Rule-change workflow, legal-review flags |
| 07 Travel & Living | Destination guides (20), arrival checklist, accommodation guidance + estimator | Verified accommodation listings/booking partners |
| 08 Hajj & Umrah | Official Nusuk/Ministry guidance, preparation checklist, licensed-provider submission queue, package-comparison structure (honest empty) | Verified provider packages |
| 09 Business | Country business guides, formation overview, entrepreneur pathways → visa assessment | Verified investment listings |
| 10 Volunteering/Fellowships | 5 verified programmes (UNV, ESC, AIESEC, Chevening, Commonwealth Youth) with lifecycle + matching | More programmes via review queue |
| 11 Document Vault | IndexedDB on-device vault, types, expiry alerts, readiness checklist, manual field confirmation | Encrypted server vault, OCR |
| 12 Application Workspace | Tracker (stages/checklists/notes), profile CV builder, SOP outline builder (user's own words) | Server sync, AI prep with consent |
| 13 AI Assistant | Rule-based over verified dataset, citations + verified dates, honest unknown fallback | LLM grounded in same dataset |
| 14 Organization Portal | Registration + listing submission → local review queue, org dashboard preview | Verified org accounts, paid labelled placement |
| 15 Community | Groups from seed entities, local Q&A + reporting, mentorship interest, rules | Public community + moderation |
| 16 Admin/Governance | Governance console: data quality, org queue, safety reports, audit log, 13-role preview switcher, translation completeness | RBAC, MFA, server audit |
| 17 Notifications | In-app inbox, per-event channel/frequency preferences, digest settings | Email/WhatsApp/push delivery |
| 18 Analytics/SEO/Growth | Coverage/freshness analytics from local data, SEO toolkit, ethical monetisation policy | GA/GSC (owner property), server analytics |
| 19 Integrations | API documentation, integration directory, **live RSS /feed.xml** | Public REST API, webhooks, API keys |
| 20 QA/Launch | 17 unit tests, 67-route smoke test, TEST-REPORT.md, launch checklist, coverage roadmap, policy centre | CI gates, monitoring, backups |
| Auto-Update Engine | Lifecycle auto-flips, Newly Opened, staleness, 24h rates, deadline-change detection | Daily GitHub Actions source checks (report-only) |
| Global i18n | 33 locales (editable JSON), RTL ar/ur/fa/ps, browser+country detection, manual override, English fallback | Native review, content translation API, /<locale>/ routing |

**i18n policy:** UI chrome is translated in all 33 locales; opportunity records
stay in source language with a visible "Details in English — official source"
note + translate-assist link (eligibility/fees/deadlines are never silently
machine-translated). Locale routing is structure-ready; chrome-only locales are
not given indexable /<locale>/ URLs yet (thin-content protection) — Urdu guide
pages carry hreflang today. Add a language: copy `src/locales/en.json` to
`<code>.json`, translate, register it in `src/lib/i18n.ts`.

Preview honesty: auth screens state the account is stored on-device only; email
verification is **not** claimed as sent; MFA/security screens are labelled
coming-with-launch, never fake-enabled.

## Currency localisation

Visitor country from Cloudflare `cf-ipcountry` (middleware sets a cookie), client
IP-lookup fallback, PKR default. Original/official amount first, visitor-local
`≈ approx.` second with rate date. Rates: `open.er-api.com` (free, no key), 24h
cache, bundled dated fallback. Manual selector in header + footer persists and
beats geo. One reusable `<Money>` component everywhere. Geo is used only for
currency/language defaults — no tracking.

## Auto-Update Engine — switching on the scheduler

Already automatic in the built site: lifecycle expiry/closing-soon, days remaining,
Newly Opened (openedAt), staleness flags, exchange-rate refresh, saved-item
deadline-change states. See `DATA.md`.

Daily source monitoring runs once deployed:

1. Push this repo to GitHub → `.github/workflows/data-update.yml` runs
   `scripts/check-sources.ts` daily (03:15 UTC) + manual dispatch.
2. It commits only `data-health.json` + `review-queue.json` (report-only,
   safe-by-default). A human reviews the queue; nothing auto-publishes.
3. Cloudflare alternative (backend phase): a Worker with a Cron Trigger
   (`[triggers] crons = ["15 3 * * *"]` in `wrangler.toml`) calling the same
   checker logic server-side and writing to PostgreSQL `source_checks` /
   `review_queue` (see `db/schema.sql`).

## Deploy to Cloudflare Pages (after Talha approves domain)

1. Create the Pages project from the GitHub repo (or direct upload of the build).
2. Framework preset: Next.js. Build command: `npm run build`.
   For static export, set `output: "export"` in `next.config.ts` and output
   directory `out`; for SSR features (middleware `cf-ipcountry`), use the
   Next-on-Pages adapter (`@cloudflare/next-on-pages`) so the geo header works.
3. Set `NEXT_PUBLIC_SITE_URL=https://<approved-domain>` in Pages env vars.
4. `public/_headers` ships security headers (CSP, nosniff, referrer, permissions).
5. Verify after deploy: `cf-ipcountry` currency detection, currency override,
   WhatsApp links, `/sitemap.xml`, `/robots.txt`, canonical URLs, 390px layout.
6. Analytics: none installed. A privacy-first hook can be enabled later with
   Talha's GA/GSC property (talhaislam153) — no measurement ID is hardcoded.

## Data layer & backend roadmap

Seed data is typed TypeScript (`src/lib/data/`) shaped as the API contract.
`db/schema.sql` contains the full PostgreSQL schema (Modules 02/03/04 +
Auto-Update: `source_checks`, `review_queue`, `data_health`, `lifecycle_events`).
API outline (Module 03 §12 / Module 04 §13): `/api/v1/dashboard`,
`/opportunities`, `/scholarships`, `/scholarships/{id}/eligibility-checks`,
`/matches/run`, `/saved-opportunities`, `/collections`, `/alerts`,
`/notifications`, `/countries`, `/institutions`, `/programmes`, `/compare`,
`/corrections`, `/admin/education/review-queue`, `/admin/education/import-batches`.
All protected endpoints require auth + ownership checks, pagination, validation,
rate limits and consistent errors.

Phase roadmap: 1 public MVP (this) → 2 accounts/backend → 3 document vault/OCR/AI
assistant → 4 jobs/visas/travel/business/community/monitoring. Next spec module
after 04: Global Jobs & Careers Database (Module 05).

## Gap-fill additions beyond spec

Legal/trust pages (privacy, terms, cookies + essential-only consent banner,
accessibility, disclaimer, about, contact, verification + report-an-error),
help centre with search, branded 404/error/offline states, PWA manifest + icons
(service worker deferred — documented risk of stale opportunity data; shell
caching can be added network-first for data pages), security headers, robots/
sitemap/canonical/hreflang-ready structure, analytics-ready placeholder (no
trackers, no invented IDs), admin preview with local CMS + export, build-time
data validation, demo profile, WhatsApp share + copy link, print stylesheet +
document checklist, skip link/focus/reduced-motion/44px targets, complete footer.

## Quality gates

- Lighthouse targets (mobile): Performance ≥90, Accessibility ≥95, SEO ≥95.
- Bundle budget: first-load JS ≤250 KB gzipped per public route; images SVG-first.
- Daily workflow includes broken-link/source checks (`check-sources`) — report-only.
- Accessibility: WCAG 2.2 AA target; keyboard, focus, labels, 44px targets,
  reduced-motion. Urdu chrome + Urdu SEO landing pages with hreflang.

## Roadmap — later, with triggers

| Item | Trigger |
|---|---|
| Real backend auth + email/push alerts | Deployment + domain approval |
| Payments for premium services | Legal entity + refund policy first |
| Organization portal + paid listings | Meaningful traffic; paid placement always labelled, never in organic ranking |
| Community | Moderation capacity in place |
| AI assistant grounded in verified DB | Sufficient verified data volume; answers cite sources + dates |
| AdSense | Content depth + approval; never on thin pages |
| Mobile app | PWA first; native only if PWA limits bite |
| Full i18n | Urdu first, then Hindi/Arabic/Bengali by traffic |
| Service worker | Network-first for data pages so opportunities never go stale |

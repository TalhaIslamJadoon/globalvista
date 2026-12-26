# GlobalVista QA Report — Modules 01–20

Date: 26 Dec 2026. Method: Vitest unit tests, production build, route smoke
test against the built server, headless-Chromium screenshots (390px + 1440px),
seed-data validation, one local `check-sources` run. No criterion silently
skipped: PASS = working now, PARTIAL = local-first preview, BACKEND =
activates with backend/deploy, FAIL = broken (none remaining).

## Automated results

| Check | Result |
|---|---|
| Unit tests (`npm test`, Vitest) | **17/17 pass** — lifecycle boundaries, matching Stage A/B, currency, i18n (33 locales + RTL set), data validation, search, saved dedupe, onboarding conditionals |
| Production build (`npm run build`) | **Pass** — 148 static/SSG pages; warnings only (home-dir lockfile, middleware→proxy deprecation) |
| Route smoke (`npm run test:smoke`) | **67/67 routes pass** — ≥1 route per module 01–20 + seeded detail pages |
| Seed validation (`npm run validate-data`) | Pass (script counts slug occurrences; true counts below) |
| Source check (`npm run check-sources`, once, local) | 8 registry sources: **2 ok, 5 moved (redirect), 1 broken (DAAD fetch failed — network/bot), 0 changed, 6 review-queue items**. Report-only; nothing auto-published. Registry in `scripts/sources.json` currently holds 8 of the watchlist sources — expand before relying on it |
| Screenshots | `~/workspace/globalvista/test-shots/` — home, scholarship detail, dashboard at 390×844 and 1440×900. Findings fixed: header crowding at 1440 (Join/nav wrapping), announcement-bar wrap at 390 |
| Responsive/a11y (CSS + screenshots) | No horizontal overflow at 390; 44px targets on controls; focus-visible rings; skip link; reduced-motion; navy #0B1F46 / blue #155EEF on white pass contrast, gold #D9A441 used only for accents/large text; RTL locales ar/ur/fa/ps flip `dir` (unit-tested list + document dir wiring) |

## Bugs found by testing and fixed

1. Lifecycle boundary: "30 days remaining" depended on time of day → calendar-day
   diff (`calendarDaysUntil`) in both lifecycle functions.
2. UMT source URL was `http://` → `https://` (data test requires https sources).
3. `/jobs` prerender crash: constant exported from a client component imported
   by a server page → moved to the data layer.
4. Header crowding at 1440px with language+currency selectors → nowrap/tighter
   padding; announcement bar wrap at 390px → min-height + padding.

## Data tests

Seed counts: **20 countries, 18 scholarships, 10 institutions, 11 programmes/
courses, 4 guides, 5 volunteering/fellowship programmes, 3 employer portals**
(71 records). 100% carry https official source + verified date (unit-tested).
Expired-as-open check: unit test asserts no past-deadline scholarship reports
open/active. Missing fee/deadline renders "not published / check official
site", never zero/free (UI + schema comments).

## Module acceptance checklist

| Module | Status | Evidence |
|---|---|---|
| 01 Design + Homepage | PASS | 17 sections, tokens, mega menu; screenshots 390/1440 |
| 02 Auth/Onboarding/Profile | PARTIAL (local) / BACKEND (email, Argon2id, MFA) | Screens + conditional onboarding unit-tested logic; preview labelled |
| 03 Dashboard/Matching/Saved | PARTIAL (local) / BACKEND (email/push) | Matching gate+weights unit-tested; saved dedupe tested |
| 04 Education Database | PASS (public) / PARTIAL (admin local) | Taxonomy, compare, corrections; coverage honesty |
| 05 Jobs & Careers | PARTIAL | Verified portals only, no invented vacancies; listings BACKEND |
| 06 Visa/Immigration | PASS (info) | Assessment + relocation; fees = check official site |
| 07 Travel & Living | PARTIAL | Guides + arrival checklist; listings BACKEND |
| 08 Hajj & Umrah | PARTIAL | Official Nusuk/Ministry links verified; provider queue local; packages BACKEND |
| 09 Business | PASS (info) | Country guides + official links; listings BACKEND |
| 10 Volunteering/Fellowships | PASS | 5 verified programmes, lifecycle wired |
| 11 Document Vault | PARTIAL (IndexedDB) / BACKEND (OCR, server vault) | Expiry alerts, checklist; no fake extraction |
| 12 Application Workspace | PARTIAL (local) | Tracker, CV from profile, SOP outline in user's words |
| 13 AI Assistant | PARTIAL (rule-based) / BACKEND (LLM) | Citations + verified dates; honest unknown |
| 14 Organization Portal | PARTIAL (local queue) | Nothing publishes without verification |
| 15 Community | PARTIAL (local) / BACKEND (public + moderation) | No fake members/posts |
| 16 Admin/Governance | PARTIAL (preview) / BACKEND (RBAC/MFA/audit) | Quality metrics, queues, safety reports, roles |
| 17 Notifications | PARTIAL (in-app + prefs) / BACKEND (email/WhatsApp) | Channels labelled, never faked |
| 18 Analytics/SEO/Growth | PARTIAL | Coverage analytics, sitemap/RSS, monetisation policy |
| 19 Integrations | PARTIAL (RSS live) / BACKEND (REST/webhooks) | /feed.xml verified in smoke test |
| 20 QA/Launch/Governance | PASS (this report) / BACKEND (CI, monitoring) | Launch checklist in admin |
| Auto-Update Engine | PARTIAL (in-app) / DEPLOY (daily checks) | Lifecycle unit-tested; checker run recorded above |
| Global i18n | PASS (chrome, 33 locales) / BACKEND (native review, content i18n) | Locale completeness unit-tested; RTL set exact |

## Remaining known limitations (honest)

- `scripts/sources.json` holds 8 sources; the in-app watchlist is larger —
  sync the registry before enabling the daily workflow.
- DAAD source check failed locally (fetch failed); recheck after deploy.
- CSC/HEC and Stipendium/HEC deadline cautions remain flagged in seed notes.
- Beykent official URL not re-verified this pass; institution recognition is
  "not confirmed" until accrediting evidence is recorded per record.
- Visual QA covered 3 screens × 2 widths; full-device testing after deploy.

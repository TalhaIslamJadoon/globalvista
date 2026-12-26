"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { scholarships } from "@/lib/data/scholarships";
import { scholarshipStatus, WHATSAPP, type Scholarship } from "@/lib/types";
import {
  evaluateScholarship, readCheckerAnswers, writeCheckerAnswers,
  RULESET_VERSION, type MatchResult,
} from "@/lib/matching";
import { PERSONAL_EVENT, logActivity, readPersonal, writePersonal } from "@/lib/personal";
import { DeadlineBadge, VerifiedLine } from "./ui";
import { SaveButton } from "./SaveButton";
import { SignInPrompt, useAccount } from "./Dashboard";

export function MatchExplanation({ m }: { m: MatchResult }) {
  const s = m.scholarship;
  return (
    <div className="mt-3 rounded-xl bg-surface p-4 text-sm" aria-label={`Why ${s.name} matched`}>
      <p>
        <strong className="text-navy-950">{m.label}</strong>
        {m.score !== null
          ? <> · relevance score <strong>{m.score}/100</strong> <span className="text-muted">(profile fit only — never a probability of admission, funding or visa approval)</span></>
          : <> · score withheld — not enough known profile data to score honestly</>}
      </p>
      {m.whyMatched.length > 0 && <p className="mt-2"><strong>Why it matched:</strong> {m.whyMatched.join(" · ")}</p>}
      {m.confirmed.length > 0 && (
        <div className="mt-2"><strong>✓ Confirmed criteria</strong>
          <ul className="mt-1 list-disc pl-5 text-slate-700">{m.confirmed.map((c) => <li key={c}>{c}</li>)}</ul></div>
      )}
      {m.missing.length > 0 && (
        <div className="mt-2"><strong>? Missing information</strong>
          <ul className="mt-1 list-disc pl-5 text-slate-700">{m.missing.map((c) => <li key={c}>{c}</li>)}</ul></div>
      )}
      {m.gaps.length > 0 && (
        <div className="mt-2"><strong>✗ Potential gaps</strong>
          <ul className="mt-1 list-disc pl-5 text-slate-700">{m.gaps.map((c) => <li key={c}>{c}</li>)}</ul></div>
      )}
      <p className="mt-2 text-muted">
        Freshness: official source confirmed · last checked {s.lastVerified} · computed{" "}
        {new Date(m.computedAt).toLocaleString("en-GB")} · rules {m.rulesetVersion} · data {m.opportunityVersion}
      </p>
      <p className="mt-1"><strong>Next action:</strong> {m.nextAction}</p>
    </div>
  );
}

const TABS = ["All matches", "Strong fit", "Possible fit", "Needs more info", "Hidden"] as const;

export function MyMatches() {
  const { account, ready } = useAccount();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All matches");
  const [sort, setSort] = useState("relevance");
  const [destination, setDestination] = useState("");
  const [funding, setFunding] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [computedAt, setComputedAt] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setHidden(readPersonal().hidden);
    sync();
    window.addEventListener(PERSONAL_EVENT, sync);
    return () => window.removeEventListener(PERSONAL_EVENT, sync);
  }, []);

  const results = useMemo(() => {
    if (!account) return [];
    const answers = readCheckerAnswers();
    return scholarships
      .map((s) => evaluateScholarship(s, account.profile, answers[s.slug] ?? {}))
      .filter((m) => scholarshipStatus(m.scholarship) !== "closed" || tab === "Hidden");
  }, [account, tab, computedAt]);

  if (!ready) return <div className="gv-container py-14"><p className="text-muted">Loading matches…</p></div>;
  if (!account) return <SignInPrompt title="Personalized matching needs an account" next="/matches" />;

  const destinations = [...new Set(scholarships.map((s) => s.destination))].sort();
  let list = results.filter((m) => {
    const isHidden = hidden.includes(m.scholarship.slug);
    if (tab === "Hidden") return isHidden;
    if (isHidden || m.eligibility === "disqualified") return false;
    if (tab === "Strong fit") return m.label === "Strong profile fit";
    if (tab === "Possible fit") return m.label === "Possible fit";
    if (tab === "Needs more info") return m.label === "More information needed";
    return true;
  });
  if (destination) list = list.filter((m) => m.scholarship.destination === destination);
  if (funding === "fully") list = list.filter((m) => m.scholarship.fullyFunded);
  if (funding === "partial") list = list.filter((m) => !m.scholarship.fullyFunded);
  list = [...list].sort((a, b) =>
    sort === "deadline"
      ? (a.scholarship.deadline ?? "9999") < (b.scholarship.deadline ?? "9999") ? -1 : 1
      : sort === "verified"
        ? a.scholarship.lastVerified < b.scholarship.lastVerified ? 1 : -1
        : (b.score ?? -1) - (a.score ?? -1));

  const profileThin = !account.profile.nationality && account.profile.education.length === 0
    && account.profile.goals.length === 0;

  const act = (slug: string, type: "hide" | "report-mismatch", title: string) => {
    const store = readPersonal();
    if (type === "hide") store.hidden = [...new Set([...store.hidden, slug])];
    store.feedback = [...store.feedback, { slug, type, at: new Date().toISOString() }];
    store.matchMeta = { profileVersion: account.profile.updatedAt, opportunityVersion: "seed-2026-12-26",
      rulesetVersion: RULESET_VERSION, computedAt: new Date().toISOString() };
    writePersonal(store);
    logActivity(type === "hide" ? "Hid recommendation" : "Reported mismatch", title);
  };
  const unhide = (slug: string) => {
    const store = readPersonal();
    store.hidden = store.hidden.filter((h) => h !== slug);
    writePersonal(store);
  };

  return (
    <div className="gv-container py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="t-h2 text-navy-950">My Matches</h1>
          <p className="mt-1 max-w-2xl text-slate-600">
            Eligibility first, relevance second. Unknown criteria stay unknown — a high fit score never
            overrides a failed mandatory rule, and no score is a guarantee.
          </p>
          <p className="mt-1 text-xs text-muted">
            Last refreshed: {computedAt ? new Date(computedAt).toLocaleString("en-GB") : "just now"} · rules {RULESET_VERSION}
          </p>
        </div>
        <button type="button" className="btn-secondary" disabled={refreshing}
          onClick={() => {
            setRefreshing(true);
            setTimeout(() => { setComputedAt(new Date().toISOString()); setRefreshing(false); }, 600);
          }}>
          {refreshing ? "Refreshing…" : "↻ Refresh matches"}
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Match categories">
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
          <label htmlFor="match-dest" className="mb-1 block text-sm font-semibold text-ink">Destination</label>
          <select id="match-dest" value={destination} onChange={(e) => setDestination(e.target.value)} className="input">
            <option value="">All destinations</option>
            {destinations.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="match-funding" className="mb-1 block text-sm font-semibold text-ink">Funding</label>
          <select id="match-funding" value={funding} onChange={(e) => setFunding(e.target.value)} className="input">
            <option value="">Any funding</option>
            <option value="fully">Fully funded (verified)</option>
            <option value="partial">Partial / contribution</option>
          </select>
        </div>
        <div>
          <label htmlFor="match-sort" className="mb-1 block text-sm font-semibold text-ink">Sort by</label>
          <select id="match-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="input">
            <option value="relevance">Relevance</option>
            <option value="deadline">Deadline soonest</option>
            <option value="verified">Recently verified</option>
          </select>
        </div>
      </div>

      {refreshing && (
        <div className="mt-6 grid gap-5 md:grid-cols-2" aria-label="Loading matches">
          {[0, 1, 2, 3].map((i) => <div key={i} className="card h-48 animate-pulse bg-surface" />)}
        </div>
      )}

      {!refreshing && list.length === 0 && (
        <div className="card mt-6 p-8 text-center">
          <h2 className="t-h5 text-navy-950">No matches in this view</h2>
          <p className="mx-auto mt-2 max-w-lg text-slate-600">
            {tab === "Hidden"
              ? "You have not hidden any recommendations."
              : profileThin
                ? "Your profile is missing the fields matching needs (goals, nationality, education). That is a data gap, not a rejection."
                : "No active verified opportunities meet the current filters. Try clearing filters or broadening destinations."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/profile" className="btn-primary">Improve profile</Link>
            <button type="button" className="btn-secondary"
              onClick={() => { setDestination(""); setFunding(""); setTab("All matches"); }}>Clear filters</button>
            <Link href="/scholarships" className="btn-secondary">Browse all scholarships</Link>
          </div>
        </div>
      )}

      {!refreshing && (
        <div className="mt-6 space-y-5">
          {list.map((m) => {
            const s = m.scholarship;
            return (
              <article key={s.slug} className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="t-h5 text-navy-950">
                      <Link href={`/scholarships/${s.slug}`} className="hover:text-global-blue">{s.name}</Link>
                    </h2>
                    <p className="text-sm text-muted">{s.provider} · {s.destination} · {s.levels.join(", ")} · {s.fullyFunded ? "Fully funded" : "Partial funding"}</p>
                  </div>
                  {s.deadline && <DeadlineBadge deadline={s.deadline} />}
                </div>
                <MatchExplanation m={m} />
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href={`/scholarships/${s.slug}`} className="btn-primary !min-h-[44px] px-4 py-2 text-sm">View details</Link>
                  <Link href={`/scholarships/${s.slug}#eligibility`} className="btn-secondary !min-h-[44px] px-4 py-2 text-sm">Check eligibility</Link>
                  <SaveButton kind="scholarship" slug={s.slug} title={s.name} href={`/scholarships/${s.slug}`}
                    provider={s.provider} country={s.destination} deadline={s.deadline} />
                  {tab === "Hidden" ? (
                    <button type="button" className="min-h-[44px] px-2 text-sm font-semibold text-global-blue hover:underline"
                      onClick={() => unhide(s.slug)}>Unhide</button>
                  ) : (
                    <button type="button" className="min-h-[44px] px-2 text-sm font-semibold text-muted hover:text-ink"
                      onClick={() => act(s.slug, "hide", s.name)}>Hide</button>
                  )}
                  <button type="button" className="min-h-[44px] px-2 text-sm font-semibold text-muted hover:text-ink"
                    onClick={() => act(s.slug, "report-mismatch", s.name)}>Report mismatch</button>
                  <Link href="/profile" className="min-h-[44px] px-2 py-2.5 text-sm font-semibold text-global-blue hover:underline">Update profile</Link>
                </div>
                <div className="mt-3"><VerifiedLine sourceUrl={s.sourceUrl} sourceLabel={s.sourceLabel} lastVerified={s.lastVerified} /></div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** SCH-003 eligibility checker: meets / does-not-meet / unknown per criterion. */
export function EligibilityChecker({ s }: { s: Scholarship }) {
  const { account } = useAccount();
  const [answers, setAnswers] = useState<Record<string, "yes" | "no" | "unsure">>({});
  const [ran, setRan] = useState(false);
  useEffect(() => { setAnswers(readCheckerAnswers()[s.slug] ?? {}); }, [s.slug]);

  const questions: { code: string; text: string }[] = [
    { code: "nationality", text: `Is your nationality eligible? Published rule: ${(s.eligibleNationalities ?? []).join(", ") || s.eligibility}` },
    { code: "level", text: `Are you applying for one of these levels: ${s.levels.join(", ")}?` },
    { code: "degree", text: "Have you completed (or will you complete before the deadline) the required previous qualification?" },
    { code: "language", text: `Can you provide the language evidence required? ${s.englishRequirement ?? "See the official eligibility text."}` },
    { code: "deadline", text: s.deadline ? `Can you submit a complete application before ${s.deadline}?` : "Can you prepare your documents before the official deadline is announced?" },
  ];

  const result = evaluateScholarship(s, account?.profile ?? null, answers);
  const summary = result.eligibility === "disqualified"
    ? "Some criteria not met"
    : result.criteria.some((c) => c.state === "unknown")
      ? "Not enough information"
      : "Appears to meet listed criteria";

  return (
    <section id="eligibility" className="card mt-8 p-6" aria-label="Eligibility checker">
      <h2 className="t-h4 text-navy-950">Check my eligibility</h2>
      <p className="mt-1 text-sm text-slate-600">
        Answer honestly — answers also feed your match explanations. This is information only; the official
        provider makes the final eligibility and award decision. Never “guaranteed eligible”.
      </p>
      <div className="mt-5 space-y-4">
        {questions.map((q) => (
          <fieldset key={q.code}>
            <legend className="text-sm font-semibold text-ink">{q.text}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["yes", "no", "unsure"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={answers[q.code] === v}
                  onClick={() => {
                    const next = { ...answers, [q.code]: v };
                    setAnswers(next);
                    writeCheckerAnswers(s.slug, next);
                  }}
                  className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition ${
                    answers[q.code] === v ? "bg-global-blue text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
                  {v === "yes" ? "Yes" : v === "no" ? "No" : "Not sure"}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <button type="button" className="btn-primary mt-6" onClick={() => setRan(true)}>See my result</button>
      {ran && (
        <div className="mt-5" role="status">
          <p className={`rounded-xl p-4 font-semibold ${
            summary === "Appears to meet listed criteria" ? "bg-emerald-50 text-emerald-900"
            : summary === "Some criteria not met" ? "bg-red-50 text-red-900"
            : "bg-amber-50 text-amber-900"}`}>
            {summary === "Appears to meet listed criteria" ? "✓ " : summary === "Some criteria not met" ? "✗ " : "? "}
            {summary}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead><tr className="border-b border-line text-muted">
                <th className="py-2 pr-3">Criterion</th><th className="py-2 pr-3">Your value</th>
                <th className="py-2 pr-3">Published rule</th><th className="py-2">Result</th>
              </tr></thead>
              <tbody>
                {result.criteria.map((c) => (
                  <tr key={c.code} className="border-b border-line align-top">
                    <td className="py-2.5 pr-3 font-semibold text-ink">{c.label}{c.hard && <span className="ml-1 text-xs text-muted">(mandatory)</span>}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{c.userValue}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{c.ruleValue}</td>
                    <td className="py-2.5 font-semibold">
                      {c.state === "meets" ? <span className="text-success">✓ Meets</span>
                        : c.state === "fails" ? <span className="text-error">✗ Does not meet</span>
                        : <span className="text-warning">? Unknown</span>}
                      <span className="block text-xs font-normal text-muted">{c.explanation}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={s.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Apply on official site ↗</a>
            <Link href="/profile" className="btn-secondary">Correct my profile</Link>
            <a href={`${WHATSAPP}?text=${encodeURIComponent(`Assalam o Alaikum, I checked eligibility for ${s.name} on GlobalVista and need guidance.`)}`}
              target="_blank" rel="noopener noreferrer" className="btn-secondary">Ask on WhatsApp</a>
          </div>
          <p className="mt-3 text-xs text-muted">
            Evidence: {s.sourceLabel} · last checked {s.lastVerified}. Correct any answer above and rerun anytime.
          </p>
        </div>
      )}
    </section>
  );
}

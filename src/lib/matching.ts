/**
 * Module 03 section 6 matching engine.
 * Stage A: eligibility gate — meets / fails / unknown per criterion.
 *   Disqualify ONLY on confirmed hard-rule failure; unknown stays unknown.
 * Stage B: relevance ranking, weights Goal 20 / Destination 15 / Level 20 /
 *   Subject 15 / Funding 15 / Timing 10 / Other 5, renormalized over known
 *   factors. Score withheld when data is insufficient. The score is a
 *   profile-fit indicator, never a probability or guarantee.
 */
import type { UserProfile } from "./account";
import type { Scholarship } from "./types";
import { scholarshipStatus } from "./types";

export const RULESET_VERSION = "match-rules-v1.0";
export const OPPORTUNITY_VERSION = "seed-2026-12-26";

export type CriterionState = "meets" | "fails" | "unknown";
export interface Criterion {
  code: string; label: string; state: CriterionState;
  userValue: string; ruleValue: string; explanation: string; hard: boolean;
}
export interface MatchResult {
  scholarship: Scholarship;
  eligibility: "eligible" | "disqualified" | "unknown";
  criteria: Criterion[];
  score: number | null; // null = insufficient data
  label: "Strong profile fit" | "Possible fit" | "More information needed" | "Does not meet a published rule";
  whyMatched: string[]; confirmed: string[]; missing: string[]; gaps: string[];
  preferenceFit: string[]; nextAction: string;
  computedAt: string; profileVersion: string; rulesetVersion: string; opportunityVersion: string;
}

const norm = (s: string) => s.trim().toLowerCase();
const levelMap: Record<string, string[]> = {
  "bachelor's": ["Bachelor", "Undergraduate"], bachelor: ["Bachelor", "Undergraduate"],
  "master's": ["Master"], master: ["Master"], phd: ["PhD", "Doctorate"], doctorate: ["PhD"],
  diploma: ["Diploma"], "short course": ["Short course"],
};

/** Answers from the eligibility checker (SCH-003) feed unknown criteria. */
export type CheckerAnswers = Record<string, Record<string, "yes" | "no" | "unsure">>;
export function readCheckerAnswers(): CheckerAnswers {
  try { return JSON.parse(localStorage.getItem("gv-checker-answers") ?? "{}") as CheckerAnswers; }
  catch { return {}; }
}
export function writeCheckerAnswers(slug: string, answers: Record<string, "yes" | "no" | "unsure">) {
  const all = readCheckerAnswers();
  all[slug] = answers;
  localStorage.setItem("gv-checker-answers", JSON.stringify(all));
}

export function evaluateScholarship(
  s: Scholarship, p: UserProfile | null, answers: Record<string, "yes" | "no" | "unsure"> = {},
): MatchResult {
  const criteria: Criterion[] = [];
  const status = scholarshipStatus(s);

  // Deadline (hard)
  criteria.push({
    code: "deadline", label: "Application deadline", hard: true,
    state: status === "closed" ? "fails" : status === "open" ? "meets" : "unknown",
    userValue: new Date().toLocaleDateString("en-GB"),
    ruleValue: s.deadline ?? "Not published — check official site",
    explanation: status === "closed" ? "The published deadline has passed."
      : status === "open" ? "The published deadline has not passed."
      : "No fixed verified deadline is published for this cycle.",
  });

  // Nationality (hard, only where provider rules state it)
  const nat = p?.nationality ?? "";
  const natAnswer = answers.nationality;
  let natState: CriterionState = "unknown";
  if ((s.eligibleNationalities ?? []).length === 0 || (s.eligibleNationalities ?? []).some((n) => /all|any|international/i.test(n))) {
    natState = nat ? "meets" : "unknown";
  } else if (nat) {
    natState = (s.eligibleNationalities ?? []).some((n) => norm(n) === norm(nat) || norm(n).includes(norm(nat))) ? "meets" : "fails";
  } else if (natAnswer === "yes") natState = "meets";
  else if (natAnswer === "no") natState = "fails";
  criteria.push({
    code: "nationality", label: "Nationality", hard: true, state: natState,
    userValue: nat || "Not provided",
    ruleValue: (s.eligibleNationalities ?? []).join(", ") || "See official eligibility",
    explanation: natState === "meets" ? "Your nationality is accepted under the published rules."
      : natState === "fails" ? "Your nationality is not in the published eligible list."
      : "Add your nationality to your profile to check this rule.",
  });

  // Study level (hard)
  const wantedLevel = p?.studyPrefs.levels[0] ?? "";
  const eduLevel = p?.education[0]?.level ?? "";
  let levelState: CriterionState = "unknown";
  if (wantedLevel) {
    const mapped = levelMap[norm(wantedLevel)] ?? [wantedLevel];
    levelState = s.levels.some((l) => mapped.some((m) => norm(l).includes(norm(m)))) ? "meets" : "fails";
  } else if (answers.level === "yes") levelState = "meets";
  else if (answers.level === "no") levelState = "fails";
  criteria.push({
    code: "level", label: "Study level", hard: true, state: levelState,
    userValue: wantedLevel || eduLevel || "Not provided",
    ruleValue: s.levels.join(", "),
    explanation: levelState === "meets" ? "Your target level is supported."
      : levelState === "fails" ? "Your target level is not offered by this scholarship."
      : "Set your target study level in preferences to check this rule.",
  });

  // Degree completed (soft-hard where stated in eligibility text)
  const hasDegree = (p?.education ?? []).some((e) => e.status === "Completed");
  const degreeState: CriterionState = hasDegree || answers.degree === "yes" ? "meets"
    : answers.degree === "no" ? "fails" : "unknown";
  criteria.push({
    code: "degree", label: "Qualification completed", hard: false, state: degreeState,
    userValue: hasDegree ? "Completed qualification on profile" : "Not provided",
    ruleValue: s.eligibility,
    explanation: degreeState === "meets" ? "A completed qualification is on your profile."
      : degreeState === "fails" ? "You indicated the required qualification is not complete."
      : "Add your education history so this can be checked.",
  });

  // Language (unknown unless a certificate is on profile)
  const langCert = (p?.languages ?? []).find((l) => l.certification.trim());
  const langState: CriterionState = langCert || answers.language === "yes" ? "meets"
    : answers.language === "no" ? "fails" : "unknown";
  criteria.push({
    code: "language", label: "Language evidence", hard: false, state: langState,
    userValue: langCert ? `${langCert.language}: ${langCert.certification}` : "Not provided",
    ruleValue: s.englishRequirement ?? "See official eligibility",
    explanation: langState === "meets" ? "Language evidence is recorded on your profile."
      : langState === "fails" ? "You indicated you do not yet have the required evidence."
      : "Language test result not provided — check the official requirement.",
  });

  const disqualified = criteria.some((c) => c.hard && c.state === "fails");
  const anyUnknown = criteria.some((c) => c.state === "unknown");
  const eligibility = disqualified ? "disqualified" : anyUnknown ? "unknown" : "eligible";

  // ---- Stage B relevance (only meaningful if not disqualified) ----
  const factors: { weight: number; value: number | null; reason?: string }[] = [];
  const goals = p?.goals ?? [];
  factors.push({ weight: 20,
    value: goals.length === 0 ? null : goals.includes("scholarships") || goals.includes("study") ? 1 : 0.3,
    reason: goals.includes("scholarships") ? "Matches your scholarships goal" : undefined });
  const dests = p?.studyPrefs.destinations ?? [];
  factors.push({ weight: 15,
    value: dests.length === 0 ? null : dests.some((d) => norm(d) === norm(s.destination)) ? 1 : 0,
    reason: dests.some((d) => norm(d) === norm(s.destination))
      ? `${s.destination} is in your preferred destinations` : undefined });
  factors.push({ weight: 20, value: levelState === "unknown" ? null : levelState === "meets" ? 1 : 0,
    reason: levelState === "meets" ? `Supports your ${wantedLevel || "target"} level` : undefined });
  const subjects = norm(p?.studyPrefs.subjects ?? "");
  const eduField = norm(p?.education[0]?.fieldOfStudy ?? "");
  const subjectHit = (subjects || eduField) && s.subjects.some((sub) =>
    /all|any/i.test(sub) || norm(sub).split(/\W+/).some((w) => w.length > 3 && (subjects.includes(w) || eduField.includes(w))));
  factors.push({ weight: 15,
    value: !subjects && !eduField ? null : subjectHit ? 1 : 0.2,
    reason: subjectHit ? "Subject area aligns with your profile" : undefined });
  const fundingNeed = p?.studyPrefs.fundingNeed ?? "";
  factors.push({ weight: 15,
    value: !fundingNeed ? null
      : fundingNeed === "Fully funded only" ? (s.fullyFunded ? 1 : 0.1)
      : s.fullyFunded ? 1 : 0.6,
    reason: s.fullyFunded ? "Fully funded coverage" : undefined });
  factors.push({ weight: 10,
    value: status === "open" ? 1 : status === "closed" ? 0 : 0.5,
    reason: status === "open" ? "Applications currently open" : undefined });
  factors.push({ weight: 5, value: p?.studyPrefs.studyMode ? 0.7 : null });

  const known = factors.filter((f) => f.value !== null);
  const knownWeight = known.reduce((a, f) => a + f.weight, 0);
  const score = disqualified || knownWeight < 40 ? null
    : Math.round((known.reduce((a, f) => a + f.weight * (f.value ?? 0), 0) / knownWeight) * 100);

  const label = disqualified ? "Does not meet a published rule"
    : score === null || anyUnknown && score < 70 ? "More information needed"
    : score >= 75 ? "Strong profile fit" : "Possible fit";

  return {
    scholarship: s, eligibility, criteria, score, label,
    whyMatched: factors.map((f) => f.reason).filter((r): r is string => !!r),
    confirmed: criteria.filter((c) => c.state === "meets").map((c) => `${c.label}: ${c.explanation}`),
    missing: criteria.filter((c) => c.state === "unknown").map((c) => `${c.label} — ${c.explanation}`),
    gaps: criteria.filter((c) => c.state === "fails").map((c) => `${c.label}: ${c.explanation}`),
    preferenceFit: factors.map((f) => f.reason).filter((r): r is string => !!r),
    nextAction: disqualified ? "Review the failed rule on the official site, or explore other scholarships."
      : anyUnknown ? "Complete the missing profile fields, then check eligibility."
      : "Check eligibility, then apply on the official provider site.",
    computedAt: new Date().toISOString(),
    profileVersion: p?.updatedAt ?? "no-profile",
    rulesetVersion: RULESET_VERSION,
    opportunityVersion: OPPORTUNITY_VERSION,
  };
}

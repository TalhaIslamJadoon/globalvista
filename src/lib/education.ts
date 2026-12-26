/**
 * Module 04 — Global Education Database taxonomy + entity model.
 * Institution ≠ Campus ≠ Programme ≠ ProgrammeOffering ≠ CourseUnit.
 * Seed universities/courses are projected into this model; fees stay
 * "not published" until a sourced fee schedule exists (never free, never 0).
 */
import { universities, courses } from "./data/universities";
import { countries } from "./data/countries";
import type { Course, University } from "./types";

export const INSTITUTION_CATEGORIES = [
  "University", "University college", "College", "Community college",
  "Technical/vocational institute", "Polytechnic", "Academy", "Language institute",
  "Training provider", "Research institute", "Online institution", "Other verified provider",
] as const;
export const OWNERSHIP_TYPES = [
  "Public/government", "Private", "Semi-government", "Statutory/autonomous",
  "Non-profit", "Faith-affiliated", "Unknown/not confirmed",
] as const;
export const RECOGNITION_STATUSES = [
  "Recognized/accredited", "Conditionally recognized", "Provisional",
  "Not recognized", "Recognition not confirmed", "Not applicable",
] as const;
export const DELIVERY_MODES = ["On-campus", "Online", "Blended/hybrid", "Distance", "Workplace-based", "Multiple modes"] as const;
export const AWARD_LEVELS = [
  "Short course", "Micro-credential", "Certificate", "Diploma", "Advanced diploma",
  "Associate", "Foundation/pathway", "Bachelor", "Postgraduate certificate/diploma",
  "Master", "Doctorate", "Professional qualification", "Non-award",
] as const;
export const STUDY_LOADS = ["Full-time", "Part-time", "Flexible", "Intensive", "Self-paced", "Unknown"] as const;
export const INTAKE_MODELS = ["Fixed annual/semester intakes", "Multiple intakes", "Rolling admission", "Open enrolment", "Not stated"] as const;

export const VERIFICATION_STATUSES = [
  "Draft", "Discovered", "Awaiting review", "Reviewed", "Official source confirmed",
  "Needs update", "Expired", "Archived", "Disputed",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const SOURCE_PRIORITY = [
  { class: 1, label: "Official government / regulator / accreditation body" },
  { class: 2, label: "Official institution website / prospectus / admissions portal" },
  { class: 3, label: "Official partner / consortium application portal" },
  { class: 4, label: "Reputable directory / aggregator (discovery only)" },
  { class: 5, label: "Community / user-submitted (lead only, never verified fact)" },
] as const;

export interface SubjectNode { code: string; name: string; parent?: string; aliases: string[] }
export const SUBJECT_TAXONOMY: SubjectNode[] = [
  { code: "computing", name: "Computing & IT", aliases: ["CS", "computer science"] },
  { code: "data-science", name: "Data science", parent: "computing", aliases: ["AI", "machine learning", "analytics"] },
  { code: "cybersecurity", name: "Cybersecurity", parent: "computing", aliases: ["information security"] },
  { code: "engineering", name: "Engineering", aliases: ["technology"] },
  { code: "mathematics", name: "Mathematics", aliases: ["maths", "statistics"] },
  { code: "business", name: "Business & management", aliases: ["MBA", "commerce"] },
  { code: "hospitality", name: "Hospitality & tourism", parent: "business", aliases: ["hotel management"] },
  { code: "health", name: "Health & medicine", aliases: ["medical", "nursing", "pharmacy"] },
  { code: "psychology", name: "Psychology & digital health", aliases: ["e-therapy"] },
  { code: "law-politics", name: "Law & politics", aliases: ["legal studies", "public policy"] },
  { code: "humanitarian", name: "Humanitarian studies", aliases: ["development", "displacement"] },
  { code: "languages", name: "Languages & linguistics", aliases: ["linguistic data"] },
];

export type BillingBasis = "per year" | "per semester" | "per credit" | "per course" | "full programme" | "one-time";
export interface FeeSchedule {
  amount: number | null; // null = not published (distinct from free / 0)
  currency: string; billingBasis: BillingBasis;
  studentCategory: "international" | "domestic" | "all";
  academicYear: string; validFrom: string | null; validTo: string | null;
  sourceUrl: string; lastChecked: string;
}
export interface Recognition {
  status: (typeof RECOGNITION_STATUSES)[number];
  accreditingBody: string | null; jurisdiction: string | null;
  evidenceUrl: string | null; validFrom: string | null; validTo: string | null;
}
export interface Campus {
  slug: string; institutionSlug: string; name: string;
  type: "main" | "branch" | "satellite" | "online" | "administrative";
  city: string | null; country: string; address: string | null;
  deliveryModes: string[]; sourceUrl: string; lastChecked: string;
  verificationStatus: VerificationStatus;
}
export interface Institution extends University {
  category: string; ownership: string; recognition: Recognition;
  verificationStatus: VerificationStatus; sourcePriorityClass: number;
  nextReviewDue: string; campuses: Campus[];
}
export interface ProgrammeOffering {
  id: string; intakeName: string; academicYear: string;
  startDate: string | null; applicationDeadline: string | null;
  deadlineTimezone: string | null; deliveryMode: string;
  languageTag: string; internationalAvailable: boolean | null;
  status: "open" | "closed" | "not stated" | "archived";
  openedAt?: string | null;
  previousOfferingId?: string;
  officialApplyUrl: string; fees: FeeSchedule[];
}
export interface Programme extends Course {
  awardLevel: string; subjectCode: string; languageTag: string;
  studyLoad: string; intakeModel: string;
  institutionSlug: string | null;
  verificationStatus: VerificationStatus; sourcePriorityClass: number;
  nextReviewDue: string; offerings: ProgrammeOffering[];
}

const REVIEW_DUE = "2027-03-26"; // fees/deadlines recheck ≤90 days from 2026-12-26

function categoryOf(u: University): string {
  if (/college/i.test(u.type) && !/university/i.test(u.name)) return "College";
  return "University";
}
function ownershipOf(u: University): string {
  if (/public/i.test(u.type)) return "Public/government";
  if (/private|foundation/i.test(u.type)) return "Private";
  return "Unknown/not confirmed";
}

export const institutions: Institution[] = universities.map((u) => ({
  ...u,
  category: categoryOf(u),
  ownership: ownershipOf(u),
  // Honest: listing never implies accreditation; body/scope not yet evidenced per record.
  recognition: { status: "Recognition not confirmed", accreditingBody: null,
    jurisdiction: u.country, evidenceUrl: null, validFrom: null, validTo: null },
  verificationStatus: "Official source confirmed",
  sourcePriorityClass: 2,
  nextReviewDue: REVIEW_DUE,
  campuses: [{
    slug: `${u.slug}-main`, institutionSlug: u.slug, name: `${u.name} — main campus (${u.city})`,
    type: "main", city: u.city, country: u.country, address: null,
    deliveryModes: ["On-campus"], sourceUrl: u.sourceUrl, lastChecked: u.lastVerified,
    verificationStatus: "Reviewed",
  }],
}));
export const institutionBySlug = (slug: string) => institutions.find((i) => i.slug === slug);
export const campusBySlug = (slug: string) =>
  institutions.flatMap((i) => i.campuses).find((c) => c.slug === slug);

const subjectCodeOf = (subject: string) =>
  SUBJECT_TAXONOMY.find((s) => s.name.toLowerCase() === subject.toLowerCase()
    || s.aliases.some((a) => subject.toLowerCase().includes(a.toLowerCase())))?.code ?? "computing";

export const programmes: Programme[] = courses.map((c) => {
  const inst = institutions.find((i) => c.institution.startsWith(i.name.replace(/ \(.*\)/, "")));
  return {
    ...c,
    awardLevel: c.level === "Master's" ? "Master" : c.level === "Bachelor's" ? "Bachelor" : c.level,
    subjectCode: subjectCodeOf(c.subject),
    languageTag: /^english/i.test(c.language) ? "en" : "und",
    studyLoad: /full-time/i.test(c.duration) ? "Full-time" : "Unknown",
    intakeModel: "Not stated",
    institutionSlug: inst?.slug ?? null,
    verificationStatus: "Official source confirmed",
    sourcePriorityClass: c.scholarshipSlug ? 3 : 2,
    nextReviewDue: REVIEW_DUE,
    offerings: [{
      id: `${c.slug}-current`, intakeName: "Current intake (see official site)",
      academicYear: "See official site", startDate: null, applicationDeadline: null,
      deadlineTimezone: null, deliveryMode: "On-campus", languageTag: "en",
      internationalAvailable: null, status: "not stated",
      officialApplyUrl: c.officialUrl,
      fees: [{
        amount: null, currency: "", billingBasis: "per year", studentCategory: "international",
        academicYear: "See official site", validFrom: null, validTo: null,
        sourceUrl: c.sourceUrl, lastChecked: c.lastVerified,
      }],
    }],
  };
});
export const programmeBySlug = (slug: string) => programmes.find((p) => p.slug === slug);

/** Coverage honesty: real counts, never worldwide completeness. */
export const coverage = {
  countries: countries.length,
  institutions: institutions.length,
  campuses: institutions.reduce((a, i) => a + i.campuses.length, 0),
  programmes: programmes.length,
  countriesWithInstitutions: new Set(institutions.map((i) => i.country)).size,
};

export function verificationLabel(status: VerificationStatus): string {
  return {
    "Official source confirmed": "✓ Official source confirmed",
    Reviewed: "Reviewed — official confirmation pending",
    "Awaiting review": "Awaiting review",
    Discovered: "Discovered — not yet reviewed",
    Draft: "Draft",
    "Needs update": "⚠ Needs update — evidence may be stale",
    Expired: "Expired",
    Archived: "Archived — no longer offered",
    Disputed: "⚠ Disputed — conflicting sources under review",
  }[status];
}

/** Admissions lifecycle per programme offering (entity-agnostic engine).
 * Unknown stays unknown: never show admissions open without a sourced
 * deadline/intake. Rolling only when a source says so. */
import { lifecycleOf, LIFECYCLE_LABEL, type LifecycleState } from "./types";
export function admissionsState(p: Programme): LifecycleState {
  const o = p.offerings[0];
  if (!o || o.status === "not stated") return "check";
  return lifecycleOf({ openingDate: null, deadline: o.applicationDeadline,
    archived: o.status === "archived", openedAt: o.openedAt });
}
export const admissionsLabel = (p: Programme) =>
  admissionsState(p) === "check"
    ? "? Admissions status not confirmed — check official site"
    : LIFECYCLE_LABEL[admissionsState(p)];

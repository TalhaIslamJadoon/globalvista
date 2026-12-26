/**
 * GlobalVista data model.
 * Every published record carries an official source URL and a last-verified
 * date (PRD Parts 6, 24, 28). Seed files in lib/data are typed so a
 * PostgreSQL + NestJS backend can replace them later without UI changes:
 * keep these shapes as the API contract.
 */

export interface SourceRef {
  sourceUrl: string;
  sourceLabel: string;
  lastVerified: string; // ISO date
}

export interface Country extends SourceRef {
  slug: string;
  name: string;
  flag: string;
  region: "Europe" | "Asia" | "North America" | "Oceania";
  capital: string;
  majorCities: string[];
  languages: string[];
  currency: string;
  educationOverview: string;
  immigrationOverview: string;
  livingCostNote: string; // always framed as an estimate / general note
  officialLinks: { label: string; url: string }[];
  featured?: boolean;
}

export type FundingType =
  | "Government"
  | "University"
  | "Regional (need-based)"
  | "European Union";

export type Level = "Bachelor's" | "Master's" | "PhD" | "Research" | "Diploma";

export interface Coverage {
  tuition: boolean;
  stipend: boolean;
  accommodation: boolean;
  airfare: boolean;
  insurance: boolean;
  note: string;
}

export interface Scholarship extends SourceRef {
  slug: string;
  name: string;
  provider: string;
  fundingType: FundingType;
  destination: string; // country name or "Multiple (Europe)"
  destinationSlug?: string;
  levels: Level[];
  subjects: string[];
  fullyFunded: boolean;
  coverage: Coverage;
  eligibility: string;
  /** ISO date when a verified current-cycle deadline exists, else null. */
  deadline: string | null;
  deadlineNote: string;
  applyUrl: string;
  featured?: boolean;
  /** Structured eligibility for matching (Module 03 §6). Only where verified. */
  eligibleNationalities?: string[];
  englishRequirement?: string;
  /** Verified stipend amount for visitor-currency display. */
  stipend?: { amount: number; currency: string; frequency: string };
  /** Lifecycle: future opening date, archived cycle, link to previous cycle. */
  openingDate?: string | null;
  archived?: boolean;
  previousCycleSlug?: string;
  openedAt?: string | null;
}

export interface University extends SourceRef {
  slug: string;
  name: string;
  country: string;
  countrySlug?: string;
  city: string;
  type: string;
  website: string;
  about: string;
  knownProgrammes: string[]; // only programmes we have verified context for
}

export interface Course extends SourceRef {
  slug: string;
  name: string;
  institution: string;
  country: string;
  level: Level;
  subject: string;
  duration: string;
  language: string;
  scholarshipSlug?: string;
  officialUrl: string;
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  readMinutes: number;
  updated: string;
  sections: { heading: string; body: string[] }[];
}

export type OpportunityStatus = "open" | "closed" | "check";

export function scholarshipStatus(s: Scholarship, today = new Date()): OpportunityStatus {
  if (!s.deadline) return "check";
  return new Date(s.deadline + "T23:59:59") >= today ? "open" : "closed";
}

export const VERIFIED = "2026-12-26";
export const WHATSAPP = "https://wa.me/923099201051";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://globalvista.example.com";

/** Scholarship lifecycle — computed automatically from dates (Auto-Update Engine).
 * Announced/Upcoming → Open → Closing soon (≤30d; ≤7d urgent) → Closed → Archived.
 * Reopening creates a NEW cycle record linked via previousCycleSlug; the old
 * cycle is never overwritten. "check" = no verified fixed deadline published. */
/** Whole calendar days from today to an ISO date (negative = past). */
export function calendarDaysUntil(isoDate: string, today = new Date()): number {
  const end = new Date(isoDate + "T00:00:00");
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}
export type LifecycleState = "upcoming" | "open" | "closing-soon" | "urgent" | "closed" | "archived" | "check";

export function lifecycleState(s: Scholarship, today = new Date()): LifecycleState {
  if (s.archived) return "archived";
  if (s.openingDate && new Date(s.openingDate + "T00:00:00") > today) return "upcoming";
  if (!s.deadline) return "check";
  const days = calendarDaysUntil(s.deadline, today);
  if (days < 0) return "closed";
  if (days <= 7) return "urgent";
  if (days <= 30) return "closing-soon";
  return "open";
}
export const isActiveLifecycle = (s: Scholarship) =>
  ["open", "closing-soon", "urgent", "check", "upcoming"].includes(lifecycleState(s));
export const LIFECYCLE_LABEL: Record<LifecycleState, string> = {
  upcoming: "🕐 Upcoming — not yet open",
  open: "● Open",
  "closing-soon": "◐ Closing soon (≤30 days)",
  urgent: "🔴 Closing within 7 days",
  closed: "✗ Closed — deadline passed",
  archived: "Archived — previous cycle",
  check: "? Check official site for deadline",
};

/** Entity-agnostic lifecycle engine (scholarships, programme intakes, later
 * jobs/visas/events): one engine, per-entity date fields. */
export interface LifecycleDates {
  openingDate?: string | null;
  deadline?: string | null;
  archived?: boolean;
  openedAt?: string | null; // stamped when the record transitioned to Open
}
export function lifecycleOf(d: LifecycleDates, today = new Date()): LifecycleState {
  if (d.archived) return "archived";
  if (d.openingDate && new Date(d.openingDate + "T00:00:00") > today) return "upcoming";
  if (!d.deadline) return "check";
  const days = calendarDaysUntil(d.deadline, today);
  if (days < 0) return "closed";
  if (days <= 7) return "urgent";
  if (days <= 30) return "closing-soon";
  return "open";
}
/** Newly opened = openedAt within the last N days and still active. */
export function isNewlyOpened(d: LifecycleDates, days = 30, today = new Date()): boolean {
  if (!d.openedAt) return false;
  const age = (today.getTime() - new Date(d.openedAt).getTime()) / 86400000;
  return age >= 0 && age <= days && ["open", "closing-soon", "urgent"].includes(lifecycleOf(d, today));
}

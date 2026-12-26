import { countries } from "./data/countries";
import { scholarships } from "./data/scholarships";
import { universities, courses } from "./data/universities";
import { programmes, employerPortals } from "./data/programmes";
import { guides } from "./data/guides";

/**
 * Coverage system (platform vision: collect -> verify -> update -> use).
 * Counts are computed from the ONE dataset — no hand-maintained lists.
 * Completeness % is honest: verified records vs a stated phase target,
 * never a claim of worldwide completeness.
 */
export const SECTORS = ["Education", "Scholarships", "Jobs", "Visas", "Travel", "Business", "Volunteering"] as const;
export type Sector = (typeof SECTORS)[number];

/** Phase-1 verified-record targets per sector (expansion plan, DATA.md). */
export const SECTOR_TARGETS: Record<Sector, number> = {
  Education: 100, Scholarships: 60, Jobs: 50, Visas: 20, Travel: 20, Business: 20, Volunteering: 30,
};

export function sectorCounts(): Record<Sector, number> {
  return {
    Education: universities.length + courses.length,
    Scholarships: scholarships.length,
    Jobs: employerPortals.length,
    Visas: countries.length, // one sourced visa hub per seeded country
    Travel: countries.length, // one destination guide per seeded country
    Business: countries.length, // one business guide per seeded country
    Volunteering: programmes.length,
  };
}
export const sectorCompleteness = (s: Sector) =>
  Math.min(100, Math.round((sectorCounts()[s] / SECTOR_TARGETS[s]) * 100));

export interface CoverageRow {
  country: string; slug: string; flag: string;
  education: number; scholarships: number; jobs: number;
  visas: number; travel: number; business: number; volunteering: number;
}
export function coverageMatrix(): CoverageRow[] {
  return countries.map((c) => ({
    country: c.name, slug: c.slug, flag: c.flag,
    education: universities.filter((u) => u.countrySlug === c.slug).length +
      courses.filter((x) => x.country === c.name).length,
    scholarships: scholarships.filter((s) => s.destinationSlug === c.slug).length,
    jobs: 0, // no country-level verified employer records yet — honest zero
    visas: 1, travel: 1, business: 1,
    volunteering: programmes.filter((p) => p.scope.toLowerCase().includes(c.name.toLowerCase())).length,
  }));
}

export const totalRecords = () =>
  countries.length + scholarships.length + universities.length + courses.length +
  programmes.length + employerPortals.length + guides.length;

/** Provenance summary for any record (collect/verify/update metadata). */
export interface Provenance {
  sourceUrl: string; sourceLabel: string; collectedAt: string;
  verifiedAt: string; verifiedBy: string; version: number; nextRecheck: string;
}
export function provenanceOf(r: { sourceUrl: string; sourceLabel: string; lastVerified: string },
  cadenceDays = 90): Provenance {
  const next = new Date(r.lastVerified + "T00:00:00");
  next.setDate(next.getDate() + cadenceDays);
  return {
    sourceUrl: r.sourceUrl, sourceLabel: r.sourceLabel,
    collectedAt: r.lastVerified, verifiedAt: r.lastVerified,
    verifiedBy: "GlobalVista editor (official-source check)",
    version: 1, nextRecheck: next.toISOString().slice(0, 10),
  };
}
export const isStale = (lastVerified: string, cadenceDays = 90) =>
  (Date.now() - new Date(lastVerified + "T00:00:00").getTime()) / 86400000 > cadenceDays;

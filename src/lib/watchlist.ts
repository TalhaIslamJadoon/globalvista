/**
 * Auto-Update Engine source registry: scholarship + admissions watchlists.
 * The scheduled checker (scripts/check-sources.ts) polls these official
 * sources; detected new/changed items become Discovered drafts in the
 * review queue — never auto-published. No scraping against site terms/robots.
 */
export interface WatchSource {
  id: string;
  name: string;
  kind: "scholarship" | "admissions";
  sourceType: "rss" | "api" | "webpage";
  url: string;
  cadenceDays: number;
  lastChecked: string;
  priorityClass: 1 | 2 | 3 | 4 | 5;
}

const CHECKED = "2026-12-26";
export const WATCHLIST: WatchSource[] = [
  { id: "em-catalogue", name: "Erasmus Mundus Catalogue (EACEA)", kind: "scholarship", sourceType: "webpage", url: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en", cadenceDays: 7, lastChecked: CHECKED, priorityClass: 1 },
  { id: "csc-uk", name: "Commonwealth Scholarship Commission", kind: "scholarship", sourceType: "webpage", url: "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-shared-scholarships/", cadenceDays: 7, lastChecked: CHECKED, priorityClass: 1 },
  { id: "italy-dsu", name: "Italy DSU regional bodies (via Universitaly)", kind: "scholarship", sourceType: "webpage", url: "https://www.universitaly.it", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 1 },
  { id: "gks-niied", name: "GKS / NIIED — Study in Korea", kind: "scholarship", sourceType: "webpage", url: "https://www.studyinkorea.go.kr", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 1 },
  { id: "csc-china", name: "CSC — Campus China", kind: "scholarship", sourceType: "webpage", url: "https://www.campuschina.org", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 1 },
  { id: "mext", name: "MEXT — Study in Japan", kind: "scholarship", sourceType: "webpage", url: "https://www.studyinjapan.go.jp", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 1 },
  { id: "stipendium", name: "Stipendium Hungaricum / Tempus", kind: "scholarship", sourceType: "webpage", url: "https://stipendiumhungaricum.hu", cadenceDays: 7, lastChecked: CHECKED, priorityClass: 1 },
  { id: "turkiye-burslari", name: "Türkiye Burslari / YTB", kind: "scholarship", sourceType: "webpage", url: "https://www.turkiyeburslari.gov.tr", cadenceDays: 7, lastChecked: CHECKED, priorityClass: 1 },
  { id: "daad", name: "DAAD scholarship database", kind: "scholarship", sourceType: "webpage", url: "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 1 },
  { id: "fulbright-usefp", name: "Fulbright Pakistan / USEFP", kind: "scholarship", sourceType: "webpage", url: "https://usefp.org/scholarships/fulbright-scholar.cfm", cadenceDays: 7, lastChecked: CHECKED, priorityClass: 1 },
  { id: "ucas", name: "UCAS (UK admissions)", kind: "admissions", sourceType: "webpage", url: "https://www.ucas.com", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 3 },
  { id: "universitaly", name: "Universitaly (Italy admissions)", kind: "admissions", sourceType: "webpage", url: "https://www.universitaly.it", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 1 },
  { id: "studyinfo-fi", name: "Studyinfo (Finland admissions)", kind: "admissions", sourceType: "webpage", url: "https://opintopolku.fi/konfo/en/", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 1 },
  { id: "uni-assist", name: "uni-assist (Germany admissions)", kind: "admissions", sourceType: "webpage", url: "https://www.uni-assist.de/en/", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 3 },
  { id: "exeter-admissions", name: "University of Exeter — postgraduate admissions", kind: "admissions", sourceType: "webpage", url: "https://www.exeter.ac.uk/study/postgraduate/", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 2 },
  { id: "polito-admissions", name: "Politecnico di Torino — admissions", kind: "admissions", sourceType: "webpage", url: "https://www.polito.it/en/admissions", cadenceDays: 14, lastChecked: CHECKED, priorityClass: 2 },
];

export const nextCheckDue = (w: WatchSource) => {
  const d = new Date(w.lastChecked);
  d.setDate(d.getDate() + w.cadenceDays);
  return d.toISOString().slice(0, 10);
};

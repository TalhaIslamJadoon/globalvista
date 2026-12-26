import type { SourceRef } from "../types";
import { VERIFIED } from "../types";

/**
 * Modules 05 + 10 seed records. ONLY verifiable employer/programme entries
 * with official links — no invented vacancies, salaries, sponsorship,
 * packages or prices. Every record: source + verified date + lifecycle.
 */
export interface EmployerPortal extends SourceRef {
  slug: string; name: string; sector: string; scope: string;
  careersUrl: string; note: string; sponsorshipNote: string;
}
const e = (x: Omit<EmployerPortal, "lastVerified">): EmployerPortal => ({ ...x, lastVerified: VERIFIED });

export const employerPortals: EmployerPortal[] = [
  e({ slug: "un-careers", name: "United Nations Careers", sector: "International organisation", scope: "Worldwide",
    careersUrl: "https://careers.un.org/home?language=en&language+=en",
    note: "Official portal for UN Secretariat job openings, internships and the Young Professionals Programme. Apply only through this portal.",
    sponsorshipNote: "Eligibility and duty-station conditions are stated per vacancy on the official portal. The UN never charges a fee at any stage of recruitment.",
    sourceUrl: "https://careers.un.org/home?language=en&language+=en", sourceLabel: "United Nations Careers (official)" }),
  e({ slug: "eures", name: "EURES — European Job Mobility Portal", sector: "Public employment service", scope: "Europe",
    careersUrl: "https://eures.europa.eu/",
    note: "The European Commission's job mobility portal, aggregating vacancies from national public employment services.",
    sponsorshipNote: "Not every vacancy is open to applicants from outside Europe — always check work-authorisation and residence requirements on the vacancy itself.",
    sourceUrl: "https://eures.europa.eu/", sourceLabel: "EURES — European Commission (official)" }),
  e({ slug: "un-volunteers-jobs", name: "UN Volunteers (assignments)", sector: "International organisation", scope: "Worldwide",
    careersUrl: "https://app.unv.org/",
    note: "UN Volunteer assignments with UN agencies worldwide, applied for through the Unified Volunteering Platform.",
    sponsorshipNote: "Assignments state their own eligibility; onsite volunteers receive a living allowance and insurance, not a salary.",
    sourceUrl: "https://app.unv.org/", sourceLabel: "United Nations Volunteers (official)" }),
];

export interface Programme extends SourceRef {
  slug: string; name: string; provider: string;
  type: "Volunteering" | "Fellowship" | "Exchange" | "Scholarship";
  scope: string; eligibility: string; funding: string;
  deadline: string | null; deadlineNote: string;
  openingDate?: string | null; openedAt?: string | null; archived?: boolean;
  applyUrl: string;
}
const p = (x: Omit<Programme, "lastVerified">): Programme => ({ ...x, lastVerified: VERIFIED });

export const programmes: Programme[] = [
  p({ slug: "un-volunteers", name: "UN Volunteers", provider: "United Nations Volunteers (UNV)",
    type: "Volunteering", scope: "Worldwide (national, international and online)",
    eligibility: "Aged 18–80. National volunteers serve in their own country; international volunteers serve abroad. Online volunteering is task-based, up to 20 hours/week for up to 12 weeks.",
    funding: "Onsite assignments include a monthly living allowance, insurance and leave. Online volunteering is unpaid with a certificate.",
    deadline: null, deadlineNote: "Assignments open year-round, each with its own closing date — see the official platform.",
    applyUrl: "https://app.unv.org/", sourceUrl: "https://app.unv.org/", sourceLabel: "United Nations Volunteers (official)" }),
  p({ slug: "european-solidarity-corps", name: "European Solidarity Corps", provider: "European Commission",
    type: "Volunteering", scope: "EU and participating countries",
    eligibility: "Register from age 17, start activities at 18–30 (up to 35 for humanitarian aid). You must be legally resident in a covered country — Pakistan was not on the eligible-residence list when checked.",
    funding: "Participation is free: programme covers travel, accommodation, food, insurance and pocket money for volunteering projects.",
    deadline: null, deadlineNote: "Projects run 2 weeks to 12 months with per-project deadlines — see the official portal.",
    applyUrl: "https://youth.europa.eu/solidarity/young-people/about_en",
    sourceUrl: "https://youth.europa.eu/solidarity/young-people/about_en", sourceLabel: "European Youth Portal (official)" }),
  p({ slug: "aiesec-global-volunteer", name: "AIESEC Global Volunteer", provider: "AIESEC",
    type: "Exchange", scope: "60+ countries/territories",
    eligibility: "Youth volunteering projects aligned to the UN Sustainable Development Goals, typically 6–8 weeks. Life and health insurance is mandatory.",
    funding: "Unpaid volunteering. No central fee is published; costs are set by each country's AIESEC entity — get the full cost in writing before accepting.",
    deadline: null, deadlineNote: "Projects run throughout the year; apply to a specific listing while it is open.",
    applyUrl: "https://aiesec.org/global-volunteer",
    sourceUrl: "https://aiesec.org/global-volunteer", sourceLabel: "AIESEC (official)" }),
  p({ slug: "chevening", name: "Chevening Scholarships", provider: "UK Government (FCDO)",
    type: "Fellowship", scope: "United Kingdom",
    eligibility: "One-year fully funded master's at any UK university for future leaders from eligible countries (including Pakistan). Requires an undergraduate degree and 2,800 hours of work experience; apply with three UK course choices.",
    funding: "Fully funded: tuition, stipend, airfare and allowances. Applying is completely free.",
    deadline: null, deadlineNote: "Annual cycle (typically opens August, closes October). The 2027–28 round closed in October 2026; next cycle dates are published on the official site.",
    applyUrl: "https://www.chevening.org/resource-hub/guidance/online-application-system/",
    sourceUrl: "https://www.chevening.org/resource-hub/guidance/online-application-system/", sourceLabel: "Chevening (official)" }),
  p({ slug: "commonwealth-youth-awards", name: "Commonwealth Youth Awards", provider: "Commonwealth Secretariat — Youth Programme",
    type: "Fellowship", scope: "56 Commonwealth member countries",
    eligibility: "Commonwealth citizens aged 15–29 engaged in development work for at least 12 months, as professional or volunteer.",
    funding: "Regional winners and finalists receive prize money (£1,000–£5,000 as published for the 2027 edition).",
    deadline: "2027-01-31", deadlineNote: "2027 nominations close 23:59 GMT, 31 January 2027 (official announcement).",
    applyUrl: "https://thecommonwealth.org/news/nominations-2027-commonwealth-youth-awards-open",
    sourceUrl: "https://thecommonwealth.org/news/nominations-2027-commonwealth-youth-awards-open",
    sourceLabel: "The Commonwealth (official)" }),
];
export const programmeBySlug = (slug: string) => programmes.find((x) => x.slug === slug);

export const JOB_CATEGORIES = ["Healthcare", "Engineering", "IT & software", "Finance & accounting",
  "Education", "Hospitality", "Construction", "Manufacturing", "Agriculture",
  "Logistics & warehousing", "Care work", "Driving & delivery", "Public sector & NGOs", "Remote"];

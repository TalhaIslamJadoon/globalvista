import type { Scholarship } from "../types";
import { VERIFIED } from "../types";

const EM_CATALOGUE = "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en";
const emCoverage = {
  tuition: true, stipend: true, accommodation: false, airfare: false, insurance: true,
  note: "Erasmus Mundus scholarship covers participation costs (tuition and insurance) plus a monthly living allowance (€1,400/month at the current standard rate) for the programme duration. Travel/visa costs are contributed to within that allowance, not paid separately.",
};
const emEligibility =
  "Bachelor's degree (or equivalent) for master's entry; open to applicants worldwide. Each programme sets its own academic, language and document requirements and its own deadline — there is no central Erasmus Mundus application.";

const EM_SLUGS = ["erasmus-mundus-joint-masters","humanresponse","euroculture","emlds","cyber","ipcvai","emsse","intermaths","cyberus"];
const s = (x: Omit<Scholarship, "lastVerified">): Scholarship => ({
  ...x,
  lastVerified: VERIFIED,
  // Structured fields for matching + visitor-currency display (Module 03/04).
  stipend: x.stipend ?? (EM_SLUGS.includes(x.slug)
    ? { amount: 1400, currency: "EUR", frequency: "month" }
    : x.slug === "stipendium-hungaricum"
      ? { amount: 43700, currency: "HUF", frequency: "month" }
      : x.slug === "daad-germany"
        ? { amount: 992, currency: "EUR", frequency: "month" }
        : undefined),
  eligibleNationalities: x.eligibleNationalities ?? (EM_SLUGS.includes(x.slug)
    ? ["All nationalities"]
    : x.slug === "fulbright-pakistan" ? ["Pakistan"] : undefined),
});

export const scholarships: Scholarship[] = [
  s({ slug: "erasmus-mundus-joint-masters", name: "Erasmus Mundus Joint Masters (EMJM)", provider: "European Commission / EACEA", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["All subjects"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: null, deadlineNote: "Varies by programme — most scholarship deadlines fall between December and February. See the official catalogue.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue", featured: true }),
  s({ slug: "humanresponse", name: "HumanResponse — Coordinated Humanitarian Response, Health and Displacement", provider: "Erasmus Mundus consortium (Iscte Lisbon coordinator)", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Humanitarian studies", "Public health", "Social sciences"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: "2027-01-07", deadlineNote: "Scholarship deadline for the 2027 intake, per programme information checked December 2026. Confirm on the official programme page.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue", featured: true }),
  s({ slug: "euroculture", name: "Euroculture — Society, Politics and Culture in a Global Context", provider: "Erasmus Mundus consortium (University of Groningen coordinator)", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Law", "Political science", "European studies"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: "2027-01-15", deadlineNote: "Deadline for the 2027 intake, per programme information checked December 2026. Confirm on the official programme page.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue" }),
  s({ slug: "emlds", name: "EMLDS — European Master in Linguistic Data Science", provider: "Erasmus Mundus consortium (NOVA Lisbon coordinator)", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Data science", "Linguistics", "Computer science"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: "2027-01-29", deadlineNote: "Deadline for the 2027 intake, per programme information checked December 2026. Confirm on the official programme page.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue" }),
  s({ slug: "cyber", name: "CYBER — Cyberspace, Behaviour and e-Therapy", provider: "Erasmus Mundus consortium", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Psychology", "Digital health", "Social sciences"], fullyFunded: true, coverage: emCoverage,
    eligibility: "Note: this programme is about cyberspace behaviour and e-therapy, not cybersecurity hacking. " + emEligibility,
    deadline: "2027-01-31", deadlineNote: "Deadline for the 2027 intake, per programme information checked December 2026. Confirm on the official programme page.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue" }),
  s({ slug: "ipcvai", name: "IPCVai — Image Processing and Computer Vision with AI", provider: "Erasmus Mundus consortium (University of Bordeaux coordinator)", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Computer science", "Artificial intelligence", "Engineering"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: "2027-02-02", deadlineNote: "Deadline for the 2027 intake, per programme information checked December 2026. Confirm on the official programme page.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue" }),
  s({ slug: "emsse", name: "EMSSE — European Master in Sustainable Systems Engineering", provider: "Erasmus Mundus consortium", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Engineering", "Sustainability"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: "2027-02-15", deadlineNote: "Deadline for the 2027 intake, per programme information checked December 2026. Confirm on the official programme page.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue" }),
  s({ slug: "intermaths", name: "InterMaths — Interdisciplinary Mathematics", provider: "Erasmus Mundus consortium (University of L'Aquila coordinator)", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Mathematics"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: "2027-02-17", deadlineNote: "Deadline for the 2027 intake, per programme information checked December 2026. Confirm on the official programme page.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue" }),
  s({ slug: "cyberus", name: "CYBERUS — Erasmus Mundus Joint Master in Cybersecurity", provider: "Erasmus Mundus consortium", fundingType: "European Union",
    destination: "Multiple (Europe)", levels: ["Master's"], subjects: ["Cybersecurity", "Computer science"], fullyFunded: true, coverage: emCoverage,
    eligibility: emEligibility, deadline: null, deadlineNote: "Cycle-dependent — check the official programme page for the current call and deadline.",
    applyUrl: EM_CATALOGUE, sourceUrl: EM_CATALOGUE, sourceLabel: "EACEA — Erasmus Mundus Catalogue" }),

  s({ slug: "commonwealth-shared", name: "Commonwealth Shared Scholarships", provider: "Commonwealth Scholarship Commission (UK) + participating UK universities", fundingType: "Government",
    destination: "United Kingdom", destinationSlug: "united-kingdom", levels: ["Master's"], subjects: ["Development-related subjects"], fullyFunded: true,
    coverage: { tuition: true, stipend: true, accommodation: false, airfare: true, insurance: false, note: "Jointly funded by the CSC and the host university: tuition, living stipend and airfare for a one-year taught master's on an approved course. The CSC charges no application fee." },
    eligibility: "Citizens of eligible Commonwealth countries (including Pakistan) who are permanently resident there, applying to an approved master's course at a participating UK university. You must apply both via CSC Central and for university admission.",
    deadline: "2026-12-10", deadlineNote: "2027/28 cycle closed 10 December 2026 (16:00 GMT) per the official CSC page. The next cycle is expected in late 2027 — check the official site.",
    applyUrl: "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-shared-scholarships-applications/",
    sourceUrl: "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-shared-scholarships-applications/", sourceLabel: "Commonwealth Scholarship Commission in the UK", featured: true }),

  s({ slug: "italy-dsu", name: "Italy Regional DSU Scholarships (Diritto allo Studio)", provider: "Italian regional right-to-study bodies (e.g. EDISU, ER.GO, DiSCo Lazio)", fundingType: "Regional (need-based)",
    destination: "Italy", destinationSlug: "italy", levels: ["Bachelor's", "Master's"], subjects: ["All subjects"], fullyFunded: false,
    coverage: { tuition: true, stipend: true, accommodation: true, airfare: false, insurance: false, note: "Need-based package: tuition exemption, a yearly cash grant (amount set by region and income band), subsidised/free canteen meals and possibly a residence place. Airfare and visa funds are NOT covered — you must show your own funds for the study visa." },
    eligibility: "Students enrolled at an Italian public university whose family income/assets (ISEE/ISPE) fall below the national ceiling. Non-EU students apply on the same terms but must document family finances from their home country. Being eligible does not guarantee payment if regional funds run out.",
    deadline: null, deadlineNote: "Each region publishes its own annual call (bando), typically in summer. 2026/27 calls have closed; 2027/28 calls are not yet published — check your region's DSU body.",
    applyUrl: "https://www.universitaly.it", sourceUrl: "https://www.universitaly.it", sourceLabel: "Universitaly / regional DSU bodies", featured: true }),

  s({ slug: "gks-korea", name: "Global Korea Scholarship (GKS)", provider: "NIIED — Government of the Republic of Korea", fundingType: "Government",
    destination: "South Korea", destinationSlug: "south-korea", levels: ["Bachelor's", "Master's", "PhD", "Research"], subjects: ["All subjects"], fullyFunded: true,
    coverage: { tuition: true, stipend: true, accommodation: false, airfare: true, insurance: true, note: "Airfare, Korean language training fees, tuition support and a monthly allowance (which includes housing/insurance components at current rates). Exact amounts are in each year's official guideline." },
    eligibility: "Citizens of NIIED-designated countries; you and both parents must not hold Korean citizenship. Apply through exactly one track — Embassy Track (online via Study in Korea) or University Track (direct to a designated university).",
    deadline: null, deadlineNote: "Graduate round usually opens in February, undergraduate in September. Check the current notice on Study in Korea — dates are not fixed by law.",
    applyUrl: "https://www.studyinkorea.go.kr/ko/plan/scholarship.do",
    sourceUrl: "https://www.studyinkorea.go.kr/ko/plan/scholarship.do", sourceLabel: "Study in Korea — Korean Government", featured: true }),

  s({ slug: "csc-china", name: "Chinese Government Scholarship (CSC)", provider: "China Scholarship Council — Government of China", fundingType: "Government",
    destination: "China", destinationSlug: "china", levels: ["Bachelor's", "Master's", "PhD"], subjects: ["All subjects"], fullyFunded: true,
    coverage: { tuition: true, stipend: true, accommodation: true, airfare: false, insurance: true, note: "Full scholarship typically covers tuition, university accommodation, a monthly stipend and comprehensive medical insurance. International airfare is generally the student's own cost unless stated otherwise in the call." },
    eligibility: "Type A (bilateral): through your home government — for Pakistan, HEC nominates and applicants apply on both the HEC portal and campuschina.org with HEC's agency number. Type B: directly through a Chinese university. Language requirements depend on the programme's teaching language.",
    deadline: "2027-01-05", deadlineNote: "HEC Pakistan route for 2027/28: HEC portal deadline reported as 5 January 2027, 4:00 PM PKT. Confirm on hec.gov.pk before relying on this date.",
    applyUrl: "https://www.campuschina.org", sourceUrl: "https://www.campuschina.org", sourceLabel: "China Scholarship Council — Campus China" }),

  s({ slug: "mext-japan", name: "MEXT Scholarship (Japanese Government)", provider: "MEXT — Government of Japan", fundingType: "Government",
    destination: "Japan", destinationSlug: "japan", levels: ["Bachelor's", "Master's", "PhD", "Research"], subjects: ["All subjects"], fullyFunded: true,
    coverage: { tuition: true, stipend: true, accommodation: false, airfare: true, insurance: false, note: "Entrance, matriculation and tuition fees paid by MEXT, a monthly allowance (amount by category in the current guideline) and return airfare. No application fee is ever charged." },
    eligibility: "Categories include Undergraduate, Research Students (master's/PhD path), College of Technology and Specialized Training. Embassy-recommendation applicants apply through the Japanese embassy in their country and sit written examinations; university-recommendation is the alternative route.",
    deadline: null, deadlineNote: "Windows are set by each Japanese embassy (main categories usually spring). Check the Embassy of Japan in your country.",
    applyUrl: "https://www.studyinjapan.go.jp/en/", sourceUrl: "https://www.studyinjapan.go.jp/en/", sourceLabel: "Study in Japan — MEXT" }),

  s({ slug: "stipendium-hungaricum", name: "Stipendium Hungaricum", provider: "Government of Hungary / Tempus Public Foundation", fundingType: "Government",
    destination: "Hungary", destinationSlug: "hungary", levels: ["Bachelor's", "Master's", "PhD"], subjects: ["All subjects"], fullyFunded: false,
    coverage: { tuition: true, stipend: true, accommodation: true, airfare: false, insurance: true, note: "Tuition-free study, monthly stipend (HUF 43,700 at bachelor's/master's level; higher for doctoral), dormitory place or HUF 40,000/month accommodation contribution, and medical insurance. The programme states this is a contribution — students add their own resources for full living costs, and airfare is not included." },
    eligibility: "Applicants from partner countries with a sending-partner nomination. For Pakistan: apply on both the HEC portal and apply.stipendiumhungaricum.hu; HEC requires USAT (undergraduate) or HAT (master's/PhD) scores.",
    deadline: "2027-01-15", deadlineNote: "Pakistan/HEC route for 2027/28 reported to close 15 January 2027 (4:00 PM PKT). Confirm on hec.gov.pk and the official programme site.",
    applyUrl: "https://stipendiumhungaricum.hu/about/", sourceUrl: "https://stipendiumhungaricum.hu/about/", sourceLabel: "Tempus Public Foundation — Government of Hungary", featured: true }),

  s({ slug: "turkiye-burslari", name: "Türkiye Burslari (Türkiye Scholarships)", provider: "YTB — Government of Türkiye", fundingType: "Government",
    destination: "Türkiye", destinationSlug: "turkiye", levels: ["Bachelor's", "Master's", "PhD", "Research"], subjects: ["All subjects (graduate health sciences excluded)"], fullyFunded: true,
    coverage: { tuition: true, stipend: true, accommodation: true, airfare: true, insurance: true, note: "Tuition, monthly stipend, accommodation, health insurance, return flights and a one-year Turkish language course. Application is free and direct — no agent is authorised." },
    eligibility: "Citizens of all countries except Türkiye (and those who lost Turkish citizenship). Minimum academic achievement and age limits apply by level; graduate scholarships do not cover health-sciences fields. Check the current criteria on the official site.",
    deadline: "2027-02-20", deadlineNote: "Official calendar window is 10 January – 20 February every year; the 2027 call confirms exact dates. Apply only via the TBBS portal.",
    applyUrl: "https://www.turkiyeburslari.gov.tr", sourceUrl: "https://www.turkiyeburslari.gov.tr", sourceLabel: "Türkiye Scholarships — YTB", featured: true }),

  s({ slug: "daad-germany", name: "DAAD Study Scholarships (Master's)", provider: "DAAD — German Academic Exchange Service", fundingType: "Government",
    destination: "Germany", destinationSlug: "germany", levels: ["Master's", "PhD", "Research"], subjects: ["All academic disciplines"], fullyFunded: false,
    coverage: { tuition: false, stipend: true, accommodation: false, airfare: true, insurance: true, note: "Monthly stipend (€992/month for master's at the current published rate), insurance contributions, travel allowance and a yearly study allowance. DAAD does NOT pay tuition fees — most German public universities charge none, which is what makes the package work." },
    eligibility: "First degree completed by the time funding begins; degree generally not older than six years; country eligibility varies by programme. Each DAAD programme is a separate call with its own deadline in the DAAD database.",
    deadline: null, deadlineNote: "Varies by programme — search the official DAAD scholarship database for your nationality, level and subject.",
    applyUrl: "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50026200",
    sourceUrl: "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50026200", sourceLabel: "DAAD scholarship database" }),

  s({ slug: "fulbright-pakistan", name: "Fulbright Master's & PhD (Pakistan)", provider: "USEFP — U.S. Government Fulbright Program", fundingType: "Government",
    destination: "United States", destinationSlug: "united-states", levels: ["Master's", "PhD"], subjects: ["All disciplines except clinical medicine"], fullyFunded: true,
    coverage: { tuition: true, stipend: true, accommodation: false, airfare: true, insurance: true, note: "Tuition, required textbooks, airfare, living stipend and health insurance. Grantees commit to returning to Pakistan and serving at least two years after the grant." },
    eligibility: "Pakistani citizens residing in Pakistan; 16 years of education for master's, 18 for PhD; GRE General required (minimum 145 in each section at the last published round). Dual US-Pakistani nationals are ineligible.",
    deadline: null, deadlineNote: "Annual cycle; the last degree round closed in spring 2026. Watch usefp.org for the next announcement (usually early in the year).",
    applyUrl: "https://usefp.org/scholarships/fulbright-scholar.cfm",
    sourceUrl: "https://usefp.org/scholarships/fulbright-scholar.cfm", sourceLabel: "USEFP — Fulbright in Pakistan" }),
];

export const scholarshipBySlug = (slug: string) => scholarships.find((x) => x.slug === slug);

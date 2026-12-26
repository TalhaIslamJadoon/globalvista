import type { Course, University } from "../types";
import { VERIFIED } from "../types";

const u = (x: Omit<University, "lastVerified">): University => ({ ...x, lastVerified: VERIFIED });

export const universities: University[] = [
  u({ slug: "university-of-exeter", name: "University of Exeter", country: "United Kingdom", countrySlug: "united-kingdom", city: "Exeter", type: "Public research university",
    website: "https://www.exeter.ac.uk", about: "Russell Group university in South West England with campuses in Exeter and Cornwall. Offers international scholarships including Exeter Excellence Scholarships; check current awards on the official site.",
    knownProgrammes: ["MSc Security and Data Science (Streatham Campus, 1 year full-time)"],
    sourceUrl: "https://www.exeter.ac.uk/masters-degrees/msc-security-and-data-science/", sourceLabel: "University of Exeter" }),
  u({ slug: "sheffield-hallam-university", name: "Sheffield Hallam University", country: "United Kingdom", countrySlug: "united-kingdom", city: "Sheffield", type: "Public university",
    website: "https://www.shu.ac.uk/", about: "Large applied university in Sheffield with a strong employability focus and gold Teaching Excellence Framework rating. Full course list, entry requirements and fees are on the official site.",
    knownProgrammes: ["MSc Data Science and AI (see official course pages for current intake)"],
    sourceUrl: "https://www.shu.ac.uk/", sourceLabel: "Sheffield Hallam University" }),
  u({ slug: "university-of-surrey", name: "University of Surrey", country: "United Kingdom", countrySlug: "united-kingdom", city: "Guildford", type: "Public research university",
    website: "https://www.surrey.ac.uk", about: "Public research university in Guildford, Surrey, known for engineering, space technology and hospitality programmes. Programmes are listed on the official site.",
    knownProgrammes: [], sourceUrl: "https://www.surrey.ac.uk", sourceLabel: "University of Surrey" }),
  u({ slug: "university-of-laquila", name: "University of L'Aquila", country: "Italy", countrySlug: "italy", city: "L'Aquila", type: "Public university",
    website: "https://www.univaq.it", about: "Public university in Abruzzo and coordinator of the InterMaths Erasmus Mundus Joint Master. Income-based tuition applies; regional DSU support is through the Abruzzo right-to-study body.",
    knownProgrammes: ["InterMaths — Interdisciplinary Mathematics (Erasmus Mundus)"],
    sourceUrl: "https://www.univaq.it", sourceLabel: "Università degli Studi dell'Aquila" }),
  u({ slug: "politecnico-di-torino", name: "Politecnico di Torino", country: "Italy", countrySlug: "italy", city: "Turin", type: "Public technical university",
    website: "https://www.polito.it/", about: "One of Italy's leading technical universities for engineering, architecture and design, with many English-taught master's programmes. Tuition for non-EU students is set in the official tuition regulation by country band.",
    knownProgrammes: [], sourceUrl: "https://www.polito.it/", sourceLabel: "Politecnico di Torino" }),
  u({ slug: "sapienza-university-of-rome", name: "Sapienza University of Rome", country: "Italy", countrySlug: "italy", city: "Rome", type: "Public university",
    website: "https://www.uniroma1.it/en/pagina-strutturale/home", about: "One of Europe's oldest and largest universities, founded in 1303. Non-EU tuition uses country bands published on the official site; DSU support in Lazio runs through DiSCo Lazio.",
    knownProgrammes: [], sourceUrl: "https://www.uniroma1.it/en/pagina-strutturale/home", sourceLabel: "Sapienza Università di Roma" }),
  u({ slug: "university-of-calabria", name: "University of Calabria", country: "Italy", countrySlug: "italy", city: "Arcavacata di Rende (Cosenza)", type: "Public university",
    website: "https://www.unical.it/portale/", about: "Public university in Calabria with an annual call for extra-EU master's students that includes a limited number of scholarship places with housing and canteen support. Always read the current official call for places, fees and deadlines.",
    knownProgrammes: ["Master's programmes under the annual extra-EU call (see official call)"],
    sourceUrl: "https://www.unical.it/portale/", sourceLabel: "Università della Calabria" }),
  u({ slug: "universiti-malaysia-terengganu", name: "Universiti Malaysia Terengganu (UMT)", country: "Malaysia", city: "Kuala Nerus, Terengganu", type: "Public university",
    website: "https://www.umt.edu.my", about: "Malaysian public university specialising in marine science, aquatic resources and environmental studies, with exchange partnerships including semester-exchange routes.",
    knownProgrammes: [], sourceUrl: "https://www.umt.edu.my", sourceLabel: "Universiti Malaysia Terengganu" }),
  u({ slug: "casa-college-cyprus", name: "Casa College", country: "Cyprus", countrySlug: "cyprus", city: "Nicosia", type: "Private college",
    website: "https://www.casacollege.ac.cy", about: "Private higher-education college in Nicosia offering accredited programmes including BSc Hotel Administration and hospitality certificates, plus an MSc in Hospitality & Tourism. Verify current accreditation and fees on the official site before enrolling.",
    knownProgrammes: ["BSc Hotel Administration", "MSc Hospitality & Tourism"],
    sourceUrl: "https://www.casacollege.ac.cy/about/", sourceLabel: "Casa College" }),
  u({ slug: "beykent-university", name: "Beykent University", country: "Türkiye", countrySlug: "turkiye", city: "Istanbul", type: "Private (foundation) university",
    website: "https://www.beykent.edu.tr", about: "Foundation university in Istanbul offering bachelor's and master's programmes including MBA options for international students. Fees and scholarship discounts change by intake — confirm on the official site.",
    knownProgrammes: ["MBA (see official site for current intake and fees)"],
    sourceUrl: "https://www.beykent.edu.tr", sourceLabel: "Beykent Üniversitesi" }),
];

export const universityBySlug = (slug: string) => universities.find((x) => x.slug === slug);

const EM = "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en";
const course = (x: Omit<Course, "lastVerified">): Course => ({ ...x, lastVerified: VERIFIED });

export const courses: Course[] = [
  course({ slug: "msc-security-and-data-science-exeter", name: "MSc Security and Data Science", institution: "University of Exeter", country: "United Kingdom", level: "Master's", subject: "Data science", duration: "1 year full-time", language: "English", officialUrl: "https://www.exeter.ac.uk/masters-degrees/msc-security-and-data-science/", sourceUrl: "https://www.exeter.ac.uk/masters-degrees/msc-security-and-data-science/", sourceLabel: "University of Exeter" }),
  course({ slug: "bsc-hotel-administration-casa", name: "BSc Hotel Administration", institution: "Casa College", country: "Cyprus", level: "Bachelor's", subject: "Hospitality & tourism", duration: "See official site", language: "English", officialUrl: "https://www.casacollege.ac.cy", sourceUrl: "https://www.casacollege.ac.cy/about/", sourceLabel: "Casa College" }),
  course({ slug: "msc-hospitality-tourism-casa", name: "MSc Hospitality & Tourism", institution: "Casa College", country: "Cyprus", level: "Master's", subject: "Hospitality & tourism", duration: "See official site", language: "English", officialUrl: "https://www.casacollege.ac.cy/msc-hospitality-in-tourism/", sourceUrl: "https://www.casacollege.ac.cy/msc-hospitality-in-tourism/", sourceLabel: "Casa College" }),
  ...([
    ["humanresponse-course", "HumanResponse — Coordinated Humanitarian Response, Health and Displacement", "Humanitarian studies", "humanresponse"],
    ["euroculture-course", "Euroculture — Society, Politics and Culture in a Global Context", "Law & politics", "euroculture"],
    ["emlds-course", "EMLDS — European Master in Linguistic Data Science", "Data science", "emlds"],
    ["cyber-course", "CYBER — Cyberspace, Behaviour and e-Therapy", "Psychology & digital health", "cyber"],
    ["ipcvai-course", "IPCVai — Image Processing and Computer Vision with AI", "Computer science & AI", "ipcvai"],
    ["emsse-course", "EMSSE — European Master in Sustainable Systems Engineering", "Engineering", "emsse"],
    ["intermaths-course", "InterMaths — Interdisciplinary Mathematics", "Mathematics", "intermaths"],
    ["cyberus-course", "CYBERUS — Joint Master in Cybersecurity", "Cybersecurity", "cyberus"],
  ] as const).map(([slug, name, subject, scholarshipSlug]) =>
    course({ slug, name, institution: "Erasmus Mundus consortium (multiple universities)", country: "Multiple (Europe)", level: "Master's", subject, duration: "2 years (typical EMJM)", language: "English (programme-dependent)", scholarshipSlug, officialUrl: EM, sourceUrl: EM, sourceLabel: "EACEA — Erasmus Mundus Catalogue" })
  ),
];

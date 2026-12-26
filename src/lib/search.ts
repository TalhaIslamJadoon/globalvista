import { countries } from "./data/countries";
import { scholarships } from "./data/scholarships";
import { universities, courses } from "./data/universities";
import { guides } from "./data/guides";

export interface SearchHit { kind: string; title: string; href: string; snippet: string }

export function searchAll(q: string): SearchHit[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const hits: SearchHit[] = [];
  const match = (...fields: string[]) => fields.join(" ").toLowerCase().includes(needle);

  for (const c of countries)
    if (match(c.name, c.capital, c.region, c.educationOverview))
      hits.push({ kind: "Country", title: `${c.flag} ${c.name}`, href: `/countries/${c.slug}`, snippet: c.educationOverview });
  for (const s of scholarships)
    if (match(s.name, s.provider, s.destination, s.subjects.join(" "), s.levels.join(" ")))
      hits.push({ kind: "Scholarship", title: s.name, href: `/scholarships/${s.slug}`, snippet: `${s.destination} · ${s.levels.join(", ")} · ${s.fullyFunded ? "Fully funded" : "Partial funding"}` });
  for (const u of universities)
    if (match(u.name, u.city, u.country, u.knownProgrammes.join(" ")))
      hits.push({ kind: "University", title: u.name, href: `/universities/${u.slug}`, snippet: `${u.city}, ${u.country}` });
  for (const c of courses)
    if (match(c.name, c.institution, c.subject, c.country))
      hits.push({ kind: "Course", title: c.name, href: `/courses`, snippet: `${c.institution} · ${c.level} · ${c.subject}` });
  for (const g of guides)
    if (match(g.title, g.summary))
      hits.push({ kind: "Guide", title: g.title, href: `/guides/${g.slug}`, snippet: g.summary });
  return hits;
}

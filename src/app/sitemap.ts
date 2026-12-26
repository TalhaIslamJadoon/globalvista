export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { countries } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { universities, courses } from "@/lib/data/universities";
import { guides } from "@/lib/data/guides";
import { SITE_URL } from "@/lib/types";

export default function sitemap(): MetadataRoute.Sitemap {
  const statics = ["", "/education", "/countries", "/scholarships", "/universities", "/courses",
    "/jobs", "/visas", "/admissions/new", "/scholarships/new", "/digest", "/stay-safe", "/book-guidance", "/ur/fully-funded-scholarships", "/ur/study-in-italy-dsu", "/guides", "/match", "/compare", "/compare-institutions", "/compare-programmes",
    "/tools/cost-estimator", "/about", "/about/verification", "/help", "/contact",
    "/privacy", "/terms", "/cookies", "/disclaimer", "/accessibility",
    "/travel", "/hajj-umrah", "/business", "/volunteering", "/jobs/employers", "/visas/assessment", "/visas/relocation", "/assistant", "/community", "/organizations", "/coverage", "/api-docs", "/policies"];
  return [
    ...statics.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 })),
    ...countries.map((c) => ({ url: `${SITE_URL}/countries/${c.slug}`, lastModified: c.lastVerified, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...scholarships.map((s) => ({ url: `${SITE_URL}/scholarships/${s.slug}`, lastModified: s.lastVerified, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...universities.map((u) => ({ url: `${SITE_URL}/universities/${u.slug}`, lastModified: u.lastVerified, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...courses.map((c) => ({ url: `${SITE_URL}/courses/${c.slug}`, lastModified: c.lastVerified, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...guides.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}

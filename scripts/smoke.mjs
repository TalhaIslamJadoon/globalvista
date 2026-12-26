/** Route smoke test (Module 20): every module route + seeded detail pages
 * must render with expected content markers. Usage: npm run build &&
 * npm run start (separate terminal) && npm run test:smoke
 * Base URL override: SMOKE_BASE=http://localhost:3100 */
const BASE = process.env.SMOKE_BASE ?? "http://localhost:3100";
const ROUTES = [
  ["/", "Explore the World"], ["/countries", "Italy"], ["/countries/italy", "Italy"],
  ["/scholarships", "Erasmus"], ["/scholarships/humanresponse", "HumanResponse"],
  ["/scholarships/new", "New"], ["/universities", "Exeter"],
  ["/universities/university-of-exeter", "Exeter"],
  ["/universities/university-of-exeter/campuses/university-of-exeter-main", "Exeter"],
  ["/courses", "Course"], ["/courses/msc-security-and-data-science-exeter", "Security"],
  ["/education", "Education"], ["/admissions/new", "New"],
  ["/jobs", "Never pay for a job"], ["/jobs/employers", "Employer"],
  ["/visas", "Visa"], ["/visas/assessment", "assessment"], ["/visas/relocation", "Relocation"],
  ["/travel", "arrival"], ["/hajj-umrah", "Nusuk"], ["/business", "Business"],
  ["/volunteering", "UN Volunteers"], ["/vault", "vault"], ["/workspace", "workspace"],
  ["/workspace/cv", "CV"], ["/workspace/sop", "outline"], ["/assistant", "Assistant"],
  ["/organizations", "Organization"], ["/community", "Community"],
  ["/notifications", "Notification"], ["/coverage", "coverage"], ["/api-docs", "API"],
  ["/policies", "Policy"], ["/feed.xml", "<rss"], ["/sitemap.xml", "<urlset"],
  ["/robots.txt", "User-Agent"], ["/register", "account"], ["/login", "Login"],
  ["/onboarding", "Onboarding"], ["/dashboard", "Dashboard"], ["/profile", "Profile"],
  ["/matches", "Matches"], ["/saved", "Saved"], ["/alerts", "Alert"],
  ["/match", "match"], ["/search?q=italy", "Search"], ["/compare", "Compare"],
  ["/compare-institutions", "Compare"], ["/compare-programmes", "Compare"],
  ["/tools/cost-estimator", "cost"], ["/guides", "Guides"],
  ["/guides/how-to-apply-erasmus-mundus", "Erasmus"], ["/digest", "digest"],
  ["/stay-safe", "safe"], ["/book-guidance", "guidance"], ["/admin", "Admin"],
  ["/about", "About"], ["/about/verification", "verification"], ["/help", "Help"],
  ["/contact", "Contact"], ["/privacy", "Privacy"], ["/terms", "Terms"],
  ["/cookies", "Cookie"], ["/disclaimer", "Disclaimer"], ["/accessibility", "Accessibility"],
  ["/ur/fully-funded-scholarships", "اسکالرشپس"], ["/services/travel", "Travel"],
];
let pass = 0; const failures = [];
for (const [path, marker] of ROUTES) {
  try {
    const res = await fetch(BASE + path, { redirect: "follow" });
    const body = await res.text();
    if (res.status === 200 && body.toLowerCase().includes(marker.toLowerCase())) pass++;
    else failures.push(`${path} -> ${res.status}, marker "${marker}" ${body.toLowerCase().includes(marker.toLowerCase()) ? "found" : "MISSING"}`);
  } catch (e) { failures.push(`${path} -> ${e.message}`); }
}
console.log(`Smoke: ${pass}/${ROUTES.length} routes passed`);
for (const f of failures) console.log("FAIL", f);
process.exit(failures.length ? 1 : 0);

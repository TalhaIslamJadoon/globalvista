import Link from "next/link";
import { countries } from "@/lib/data/countries";
import { scholarships } from "@/lib/data/scholarships";
import { universities, courses } from "@/lib/data/universities";
import { guides } from "@/lib/data/guides";
import { isActiveLifecycle, lifecycleState } from "@/lib/types";
import { Badge, ScholarshipCard } from "@/components/ui";
import { Hero } from "@/components/Hero";
import { UniversalSearch } from "@/components/UniversalSearch";
import { HomeCountries } from "@/components/filters";

/* Homepage — Module 01 Part C, 17 sections in order.
   01 announcement + 02 nav live in Header; 17 footer in Footer. */

const CATEGORIES = [
  { icon: "🎓", title: "Study Abroad", text: "Universities, colleges and courses worldwide.", href: "/countries" },
  { icon: "🏆", title: "Scholarships", text: "Government, university and fully funded awards.", href: "/scholarships" },
  { icon: "💼", title: "Global Careers", text: "International jobs and honest sponsorship guidance.", href: "/jobs" },
  { icon: "🛂", title: "Visa & Immigration", text: "Student, work and visitor routes, official links.", href: "/visas" },
  { icon: "✈️", title: "Travel & Tourism", text: "Destination guidance and travel requirements.", href: "/travel" },
  { icon: "📈", title: "Business & Investment", text: "Company formation and trade opportunities.", href: "/business" },
  { icon: "🤝", title: "Volunteering", text: "Volunteer, fellowship and exchange programmes.", href: "/volunteering" },
  { icon: "🕋", title: "Hajj & Umrah", text: "Licensed providers and official guidance.", href: "/hajj-umrah" },
];

const SUBJECTS = [
  "Computer Science and IT", "Business and Management", "Engineering", "Medicine and Health Sciences",
  "Social Sciences", "Law", "Arts and Humanities", "Natural Sciences",
  "Technical and Vocational Education", "Language and Short Courses",
];

function SectionHead({ title, text, href, linkLabel }: { title: string; text?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="t-h2 text-navy-950">{title}</h2>
        {text && <p className="mt-2 max-w-3xl text-slate-600">{text}</p>}
      </div>
      {href && linkLabel && <Link href={href} className="font-semibold text-global-blue hover:underline">{linkLabel} →</Link>}
    </div>
  );
}

export default function HomePage() {
  const counts: Record<string, { unis: number; scholarships: number }> = {};
  for (const c of countries) {
    counts[c.slug] = {
      unis: universities.filter((u) => u.countrySlug === c.slug).length,
      scholarships: scholarships.filter((s) => s.destinationSlug === c.slug).length,
    };
  }
  const latest = scholarships
    .filter((s) => ["open", "closing-soon", "urgent"].includes(lifecycleState(s)))
    .sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999"))
    .slice(0, 6);
  const government = scholarships.filter((s) => s.fundingType === "Government" && isActiveLifecycle(s)).slice(0, 4);

  return (
    <>
      {/* 03 Hero */}
      <Hero />

      {/* 04 Universal search */}
      <section className="gv-container -mt-2 pb-4 pt-8" aria-label="Search">
        <UniversalSearch />
      </section>

      <div className="gv-container space-y-20 py-14">
        {/* 05 Category shortcuts */}
        <section aria-labelledby="cat-h">
          <div className="mb-6 text-center">
            <h2 id="cat-h" className="t-h2 text-navy-950">Everything You Need, All in One Place</h2>
            <p className="mx-auto mt-2 max-w-2xl text-slate-600">Explore the opportunities and services available through GlobalVista.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATEGORIES.map((cat) => (
              <Link key={cat.title} href={cat.href} className="card group p-5">
                <div className="text-3xl" aria-hidden>{cat.icon}</div>
                <h3 className="t-h5 mt-2 text-navy-950">{cat.title}</h3>
                <p className="mt-1 hidden text-sm text-slate-600 sm:block">{cat.text}</p>
                <span className="mt-3 inline-block text-sm font-semibold text-global-blue group-hover:underline">Explore →</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 06 Explore countries */}
        <section aria-labelledby="countries-h">
          <SectionHead title="Explore Opportunities Around the World"
            text="Discover education, careers, scholarships and services by destination. Counts below are real listed records — never fabricated."
            href="/countries" linkLabel="View all countries" />
          <HomeCountries items={countries} counts={counts} />
          <p className="mt-4 text-sm text-muted">
            Comparing destinations? <Link href="/compare" className="font-semibold text-global-blue hover:underline">Compare 2–3 countries side by side →</Link>
          </p>
        </section>

        {/* 07 Featured universities */}
        <section aria-labelledby="unis-h">
          <SectionHead title="Discover Leading Institutions"
            text="Only verified institutions appear here, each with its official website."
            href="/universities" linkLabel="View all universities" />
          <div className="grid gap-4 md:grid-cols-3">
            {universities.slice(0, 6).map((u) => (
              <article key={u.slug} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-xl font-bold text-navy-950" aria-hidden>
                    {u.name.charAt(0)}
                  </span>
                  <Badge variant="verified">✓ Verified</Badge>
                </div>
                <h3 className="t-h5 mt-3 text-navy-950"><Link href={`/universities/${u.slug}`} className="hover:underline">{u.name}</Link></h3>
                <p className="text-sm text-muted">{u.city}, {u.country} · {u.type}</p>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">{u.about}</p>
                <p className="mt-3 text-xs font-medium text-muted">
                  {u.knownProgrammes.length > 0
                    ? `${u.knownProgrammes.length} verified programme${u.knownProgrammes.length === 1 ? "" : "s"} listed`
                    : "Programmes listed on official site"}
                </p>
                <Link href={`/universities/${u.slug}`} className="mt-auto pt-3 text-sm font-semibold text-global-blue hover:underline">View university →</Link>
              </article>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <Link href="/countries" className="text-global-blue hover:underline">Explore by country →</Link>
            <Link href="/compare" className="text-global-blue hover:underline">Compare destinations →</Link>
          </div>
        </section>

        {/* 08 Latest scholarships */}
        <section aria-labelledby="latest-h">
          <SectionHead title="Scholarships That Can Help You Go Further"
            text="Current opportunities only — expired listings are never shown as current. Coverage is checked component by component."
            href="/scholarships" linkLabel="Find all scholarships" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((s) => <ScholarshipCard key={s.slug} s={s} />)}
          </div>
        </section>
      </div>

      {/* 09 Government scholarships — navy section */}
      <section className="bg-navy-950 py-16 text-white" aria-labelledby="gov-h">
        <div className="gv-container">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="gov-h" className="t-h2">Explore Government-Funded Opportunities</h2>
              <p className="mt-2 max-w-3xl text-slate-300">
                Official government programmes, clearly distinguished from university and private awards —
                each with its official provider and source link.
              </p>
            </div>
            <Link href="/scholarships?funding=Government" className="btn-outline-light">View Government Scholarships</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {government.map((s) => <ScholarshipCard key={s.slug} s={s} dark />)}
          </div>
        </div>
      </section>

      <div className="gv-container space-y-20 py-16">
        {/* 10 Explore courses */}
        <section aria-labelledby="courses-h">
          <SectionHead title="Find the Right Course for Your Future"
            text={`${courses.length} verified programmes listed so far, including Erasmus Mundus joint masters with scholarships.`}
            href="/courses" linkLabel="Explore All Courses" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {SUBJECTS.map((subject) => (
              <Link key={subject} href={`/search?q=${encodeURIComponent(subject.split(" and ")[0])}&category=Study`}
                className="card p-4 text-sm font-semibold text-navy-950 hover:text-global-blue">
                {subject}
              </Link>
            ))}
          </div>
        </section>

        {/* 11 International careers — honest empty state, no invented jobs */}
        <section aria-labelledby="careers-h" className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <SectionHead title="Your Next Career Could Be Anywhere"
            text="Verified employer listings with explicit sponsorship status arrive in Phase 4. Until then, our careers centre explains how sponsorship and work permits really work — so you can judge any offer safely."
            href="/jobs" linkLabel="Explore Global Jobs" />
          <div className="flex flex-wrap gap-2">
            {["Healthcare", "Engineering", "IT & software", "Hospitality", "Construction", "Logistics", "Care work", "Agriculture"].map((cat) => (
              <Link key={cat} href="/jobs" className="rounded-full bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-blue-50 hover:text-global-blue">{cat}</Link>
            ))}
          </div>
          <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <strong>No listings yet — on purpose.</strong> We will never publish invented jobs or imply visa
            sponsorship an employer has not stated. When verified listings launch, each will show employer
            verification, disclosed salary and sponsorship status.
          </p>
        </section>

        {/* 12 How it works */}
        <section aria-labelledby="how-h">
          <div className="mb-6 text-center">
            <h2 id="how-h" className="t-h2 text-navy-950">How GlobalVista Works</h2>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["🌍", "Explore the world", "Browse countries, universities, scholarships and careers free — no account needed for public information."],
              ["👤", "Create your profile", "Accounts and the unified student profile arrive next module. Today, Match Me works without sign-up."],
              ["🎯", "Find your matches", "Transparent matching shows what you meet, what you don't, and what's missing — never a false guarantee."],
              ["🚀", "Prepare your future", "Apply on official portals, with optional fixed-fee human guidance on WhatsApp."],
            ].map(([icon, title, text], i) => (
              <li key={title} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="text-3xl" aria-hidden>{icon}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-global-blue font-bold text-white">{i + 1}</span>
                </div>
                <h3 className="t-h5 mt-3 text-navy-950">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 13 GlobalVista AI */}
        <section className="rounded-2xl bg-navy-950 p-6 text-white sm:p-10" aria-labelledby="ai-h">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-500">AI-powered assistance · Early version</p>
          <h2 id="ai-h" className="t-h2 mt-2">Meet Your GlobalVista AI Assistant</h2>
          <p className="mt-3 max-w-2xl text-slate-200">
            Get help exploring countries, finding eligible scholarships, comparing universities and preparing
            applications. The full assistant arrives in a later phase, grounded only in verified records —
            today you can use its transparent first step, the matching tool.
          </p>
          <div className="mt-6 flex max-w-2xl items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3">
            <span aria-hidden>✨</span>
            <p className="text-slate-300">&ldquo;Find Master&apos;s scholarships in Germany…&rdquo;</p>
          </div>
          <Link href="/match" className="btn-primary mt-6">Start with GlobalVista AI (matching)</Link>
          <p className="mt-3 text-sm text-slate-400">A match is guidance, never a guarantee of selection.</p>
        </section>

        {/* 14 Why GlobalVista */}
        <section aria-labelledby="why-h">
          <div className="mb-6 text-center">
            <h2 id="why-h" className="t-h2 text-navy-950">Global Opportunities Should Be Accessible to Everyone</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["🆓", "Free core platform access", "Public information and core discovery are free, with no mandatory consultancy fees."],
              ["🌐", "Global information in one place", "Countries, universities, scholarships, jobs and visas in one searchable platform."],
              ["🎯", "Personalized opportunity discovery", "Matching against your level, subject, budget and preferred region — with reasons shown."],
              ["✓", "Official sources, transparent verification", "Every record shows its official source and last-verified date. Expired means expired."],
            ].map(([icon, title, text]) => (
              <div key={title} className="card p-6">
                <div className="text-3xl" aria-hidden>{icon}</div>
                <h3 className="t-h5 mt-3 text-navy-950">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-5 max-w-3xl text-center text-sm text-muted">
            Free information does not make third-party costs free: university application charges, government
            and visa fees, tests and travel remain the user&apos;s responsibility.{" "}
            <Link href="/about/verification" className="font-semibold text-global-blue hover:underline">How we verify records →</Link>
          </p>
        </section>

        {/* 15 Guides */}
        <section aria-labelledby="guides-h">
          <SectionHead title="Guides & Articles" href="/guides" linkLabel="Explore All Guides" />
          <div className="grid gap-4 sm:grid-cols-2">
            {guides.map((g) => (
              <article key={g.slug} className="card p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  Guide · {g.readMinutes} min read · {g.updated} · GlobalVista team
                </p>
                <h3 className="t-h5 mt-1 text-navy-950"><Link href={`/guides/${g.slug}`} className="hover:underline">{g.title}</Link></h3>
                <p className="mt-1 text-sm text-slate-600">{g.summary}</p>
                <Link href={`/guides/${g.slug}`} className="mt-3 inline-block text-sm font-semibold text-global-blue hover:underline">Read more →</Link>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* 16 Final CTA */}
      <section className="bg-global-blue py-16 text-center text-white" aria-labelledby="cta-h">
        <div className="gv-container">
          <h2 id="cta-h" className="t-h2">Your Global Journey Starts Here</h2>
          <p className="mx-auto mt-3 max-w-2xl text-blue-100">
            Create your free GlobalVista account and start discovering opportunities that match your ambitions.
            Accounts open next module — register your interest today and explore everything free meanwhile.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/join" className="rounded-lg bg-white px-6 py-3 font-semibold text-global-blue transition hover:bg-blue-50">Create Free Account</Link>
            <Link href="/#search" className="btn-outline-light">Explore Opportunities</Link>
          </div>
        </div>
      </section>
    </>
  );
}

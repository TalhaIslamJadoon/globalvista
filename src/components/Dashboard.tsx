"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  GOALS, emptyProfile, hashPassword, profileCompleteness, readAccount, readSession,
  setSession, uid, writeAccount, type LocalAccount,
} from "@/lib/account";
import { scholarships } from "@/lib/data/scholarships";
import { isNewlyOpened, lifecycleState, scholarshipStatus } from "@/lib/types";
import { evaluateScholarship, readCheckerAnswers, RULESET_VERSION, OPPORTUNITY_VERSION } from "@/lib/matching";
import { PERSONAL_EVENT, readPersonal, writePersonal, logActivity } from "@/lib/personal";
import { DeadlineBadge, ScholarshipCard } from "./ui";
import { SaveButton } from "./SaveButton";

export function useAccount() {
  const [account, setAccount] = useState<LocalAccount | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => { setAccount(readSession() ? readAccount() : null); setReady(true); };
    sync();
    window.addEventListener("gv-account-changed", sync);
    return () => window.removeEventListener("gv-account-changed", sync);
  }, []);
  return { account, ready };
}

export function SignInPrompt({ title, next }: { title: string; next: string }) {
  return (
    <div className="gv-container py-14">
      <div className="card mx-auto max-w-lg p-8 text-center">
        <h1 className="t-h3 text-navy-950">{title}</h1>
        <p className="mt-2 text-slate-600">
          This is personalised, so it needs your free GlobalVista account. Public browsing stays open
          without one — and we will bring you right back here after sign-in.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href={`/register?next=${encodeURIComponent(next)}`} className="btn-primary">Create Free Account</Link>
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn-secondary">Login</Link>
          <button type="button" className="btn-secondary"
            onClick={async () => {
              const { salt, hash } = await hashPassword("demo-" + uid());
              const profile = emptyProfile("PKR");
              Object.assign(profile, {
                firstName: "Demo", lastName: "Student", displayName: "Demo Student",
                nationality: "Pakistan", residenceCountry: "Pakistan", residenceCity: "Abbottabad",
                goals: ["study", "scholarships"],
                education: [{ id: uid(), level: "Bachelor's", qualification: "BS Computer Science",
                  fieldOfStudy: "Computer science", institutionName: "Demo University", country: "Pakistan",
                  startDate: "2020-09", endDate: "2024-06", status: "Completed", gradeValue: "3.4", gradeScale: "CGPA 4.0" }],
                skills: ["Data analysis", "Python-free TypeScript"],
                languages: [{ language: "English", proficiency: "Professional", certification: "" }],
              });
              profile.studyPrefs = { ...profile.studyPrefs, destinations: ["Italy", "Germany"],
                levels: ["Master's"], subjects: "Computer science, data science",
                fundingNeed: "Fully funded only", tuitionMax: "0", tuitionCurrency: "PKR" };
              writeAccount({
                id: uid(), email: "demo@globalvista.local", passwordSalt: salt, passwordHash: hash,
                accountStatus: "pending_verification", emailVerifiedAt: null,
                consents: { terms: true, marketing: false, policyVersion: "demo", capturedAt: new Date().toISOString() },
                profile, onboarding: { currentStep: 6, completedSteps: [1,2,3,4,5,6], status: "completed", updatedAt: new Date().toISOString() },
                createdAt: new Date().toISOString(), lastLoginAt: new Date().toISOString(),
              });
              setSession(true);
              window.location.href = next;
            }}>
            Try demo profile (labelled demo data)
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">Demo data is clearly labelled and one-tap deletable in Profile → Privacy & consent.</p>
      </div>
    </div>
  );
}

const daysLeft = (iso: string) => Math.ceil((new Date(iso + "T23:59:59").getTime() - Date.now()) / 86400000);

export function Dashboard() {
  const { account, ready } = useAccount();
  const [personal, setPersonal] = useState(() => (typeof window === "undefined" ? null : readPersonal()));
  const [query, setQuery] = useState("");
  useEffect(() => {
    const sync = () => setPersonal(readPersonal());
    sync();
    window.addEventListener(PERSONAL_EVENT, sync);
    return () => window.removeEventListener(PERSONAL_EVENT, sync);
  }, []);

  const matches = useMemo(() => {
    if (!account) return [];
    const answers = readCheckerAnswers();
    return scholarships
      .filter((s) => scholarshipStatus(s) !== "closed")
      .map((s) => evaluateScholarship(s, account.profile, answers[s.slug] ?? {}))
      .filter((m) => m.eligibility !== "disqualified")
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  }, [account]);

  if (!ready) return <div className="gv-container py-14"><p className="text-muted">Loading your dashboard…</p></div>;
  if (!account) return <SignInPrompt title="Your dashboard needs an account" next="/dashboard" />;

  const p = account.profile;
  const name = p.displayName || p.firstName || "there";
  const completeness = profileCompleteness(p);
  const saved = personal?.saved ?? [];
  const dismissed = personal?.dismissedDeadlines ?? [];
  const hidden = personal?.hidden ?? [];
  const deadlines = saved
    .filter((i) => i.type === "Scholarship" && !dismissed.includes(i.id))
    .map((i) => ({ item: i, s: scholarships.find((x) => x.slug === i.slug) }))
    .filter((x) => x.s?.deadline)
    .sort((a, b) => (a.s!.deadline! < b.s!.deadline! ? -1 : 1));
  const recommendations = matches.filter((m) => !hidden.includes(m.scholarship.slug)).slice(0, 3);
  const strong = matches.filter((m) => m.label === "Strong profile fit").length;
  const tips: { text: string; why: string; href: string }[] = [];
  if (!p.nationality) tips.push({ text: "Add your nationality", why: "Many scholarships restrict eligibility by nationality — without it, matches stay 'unknown'.", href: "/profile?tab=personal" });
  if (p.education.length === 0) tips.push({ text: "Add your education history", why: "Level and field drive scholarship matching.", href: "/profile?tab=education" });
  if (p.studyPrefs.destinations.length === 0) tips.push({ text: "Pick preferred destinations", why: "Destination preference is 15% of the relevance score.", href: "/profile?tab=study" });
  if (!p.studyPrefs.levels[0]) tips.push({ text: "Set your target study level", why: "Level fit is 20% of the relevance score and a hard eligibility rule.", href: "/profile?tab=study" });
  if (p.languages.length === 0) tips.push({ text: "Add languages / test scores", why: "Language evidence is checked against published requirements.", href: "/profile?tab=skills" });

  const hideRec = (slug: string, title: string) => {
    const store = readPersonal();
    store.hidden = [...new Set([...store.hidden, slug])];
    store.feedback = [...store.feedback, { slug, type: "not-interested" as const, at: new Date().toISOString() }];
    writePersonal(store);
    logActivity("Not interested", title);
  };
  const dismissDeadline = (id: string) => {
    const store = readPersonal();
    store.dismissedDeadlines = [...new Set([...store.dismissedDeadlines, id])];
    writePersonal(store);
  };
  const addReminder = (id: string, title: string, deadline: string) => {
    const store = readPersonal();
    const item = store.saved.find((i) => i.id === id);
    if (item) {
      const d = new Date(deadline + "T09:00:00");
      d.setDate(d.getDate() - 7);
      item.reminderAt = d.toISOString();
      store.notifications = [{ id: `${Date.now()}`, type: "reminder",
        title: `Reminder set: ${title}`, body: `We will surface this in your inbox 7 days before the deadline (${deadline}). Email/push activate with accounts launch.`,
        href: item.href, createdAt: new Date().toISOString(), readAt: null }, ...store.notifications];
      writePersonal(store);
      logActivity("Reminder set", title, item.href);
    }
  };

  return (
    <div className="gv-container py-8">
      {/* W01 Welcome */}
      <section className="card p-6 sm:p-8" aria-label="Welcome">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="t-h3 text-navy-950">Welcome back, {name}</h1>
            <p className="mt-1 text-slate-600">Your GlobalVista journey starts here — matches, deadlines and saved opportunities in one place.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {p.goals.map((g) => (
                <span key={g} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-navy-950">
                  {GOALS.find((x) => x.code === g)?.icon} {GOALS.find((x) => x.code === g)?.label}
                </span>
              ))}
              {p.goals.length === 0 && <span className="text-sm text-muted">No goals selected yet.</span>}
            </div>
          </div>
          <div className="min-w-[200px]">
            <div className="flex justify-between text-sm"><span className="font-semibold text-ink">Profile completion</span><span className="font-bold text-global-blue">{completeness}%</span></div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface" role="progressbar" aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion">
              <div className="h-full bg-success" style={{ width: `${completeness}%` }} />
            </div>
            <div className="mt-3 flex gap-2">
              <Link href="/profile" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm">Edit profile</Link>
              {account.onboarding.status !== "completed" && (
                <Link href="/onboarding" className="btn-primary !min-h-[44px] px-4 py-2 text-sm">Continue setup</Link>
              )}
            </div>
          </div>
        </div>
        {/* W02 Quick search + quick actions */}
        <form className="mt-6 flex flex-col gap-2 sm:flex-row" action="/search" method="get" role="search">
          <label htmlFor="dash-search" className="sr-only">Quick search opportunities</label>
          <input id="dash-search" name="q" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scholarships, countries, universities…" className="input flex-1" />
          <button type="submit" className="btn-primary">Search</button>
        </form>
        <nav aria-label="Quick actions" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
          <Link href="/scholarships" className="rounded-full border border-line px-4 py-2 hover:border-global-blue hover:text-global-blue">Find scholarships</Link>
          <Link href="/universities" className="rounded-full border border-line px-4 py-2 hover:border-global-blue hover:text-global-blue">Explore universities</Link>
          <Link href="/matches" className="rounded-full border border-line px-4 py-2 hover:border-global-blue hover:text-global-blue">My matches</Link>
          <Link href="/saved" className="rounded-full border border-line px-4 py-2 hover:border-global-blue hover:text-global-blue">View saved</Link>
        </nav>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* W03 Match overview */}
        <section className="card p-6" aria-label="Match overview">
          <h2 className="t-h5 text-navy-950">Match overview</h2>
          {matches.length === 0 ? (
            <>
              <p className="mt-2 text-sm text-slate-600">We don&apos;t have enough information to show personalized matches yet. Add your study goals and academic background.</p>
              <Link href="/profile" className="btn-primary mt-4">Improve profile</Link>
            </>
          ) : (
            <>
              <p className="mt-3 text-4xl font-bold text-navy-950">{matches.length}</p>
              <p className="text-sm text-slate-600">active scholarships not ruled out by your profile{strong > 0 && <> · <strong>{strong} strong fit</strong></>}</p>
              <p className="mt-1 text-xs text-muted">Computed just now from verified records · rules {RULESET_VERSION}. A fit score is not a probability of success.</p>
              <Link href="/matches" className="btn-primary mt-4">View matches</Link>
            </>
          )}
        </section>

        {/* W04 Deadlines */}
        <section className="card p-6" aria-label="Upcoming deadlines">
          <div className="flex items-center justify-between">
            <h2 className="t-h5 text-navy-950">Upcoming deadlines</h2>
            <Link href="/alerts" className="text-sm font-semibold text-global-blue hover:underline">View all</Link>
          </div>
          {deadlines.length === 0 ? (
            <>
              <p className="mt-2 text-sm text-slate-600">No upcoming deadlines in your tracked opportunities.</p>
              <Link href="/scholarships" className="btn-secondary mt-4">Explore current scholarships</Link>
            </>
          ) : (
            <ul className="mt-3 space-y-3">
              {deadlines.slice(0, 4).map(({ item, s }) => (
                <li key={item.id} className="border-b border-line pb-3 last:border-0">
                  <Link href={item.href} className="font-semibold text-ink hover:text-global-blue">{item.title}</Link>
                  <p className="text-sm text-muted">{s!.provider} · deadline {s!.deadline} · {daysLeft(s!.deadline!)} days remaining</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <DeadlineBadge deadline={s!.deadline!} />
                    <button type="button" className="min-h-[36px] text-sm font-semibold text-global-blue hover:underline"
                      onClick={() => addReminder(item.id, item.title, s!.deadline!)}>
                      {item.reminderAt ? "✓ Reminder set" : "Add reminder"}
                    </button>
                    <button type="button" className="min-h-[36px] text-sm font-semibold text-muted hover:text-ink"
                      onClick={() => dismissDeadline(item.id)}>Dismiss</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* W07 Profile tips */}
        <section className="card p-6" aria-label="Profile improvement">
          <h2 className="t-h5 text-navy-950">Improve your matches</h2>
          {tips.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">✓ Your profile covers the key matching fields. Keep it updated as your plans change.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {tips.slice(0, 3).map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="font-semibold text-global-blue hover:underline">{t.text} →</Link>
                  <p className="text-sm text-slate-600">{t.why}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* New for you — newly opened matching the profile */}
      <section className="card mt-6 p-6" aria-label="New for you">
        <div className="flex items-center justify-between">
          <h2 className="t-h5 text-navy-950">🆕 New for you</h2>
          <Link href="/scholarships/new" className="text-sm font-semibold text-global-blue hover:underline">New scholarships</Link>
          <Link href="/admissions/new" className="text-sm font-semibold text-global-blue hover:underline">New admissions</Link>
        </div>
        {matches.filter((m) => isNewlyOpened(m.scholarship)).length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Nothing newly opened matching your profile in the last 30 days. When the source monitor finds a
            new cycle and it passes review, it appears here and in your alerts inbox automatically.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {matches.filter((m) => isNewlyOpened(m.scholarship)).slice(0, 4).map((m) => (
              <li key={m.scholarship.slug}>
                <Link href={`/scholarships/${m.scholarship.slug}`} className="font-semibold text-ink hover:text-global-blue">{m.scholarship.name}</Link>
                <span className="text-sm text-muted"> · opened {m.scholarship.openedAt?.slice(0, 10)} · {m.label}</span>
              </li>
            ))}
          </ul>
        )}
        {saved.filter((i) => i.type === "Scholarship").some((i) => {
          const sch = scholarships.find((x) => x.slug === i.slug);
          return sch && lifecycleState(sch) === "closed";
        }) && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900">
            ⚠ A scholarship you saved has recently closed — see the deadline centre for its next cycle watch.
          </p>
        )}
      </section>

      {/* W05 Recommendations */}
      <section className="mt-6" aria-label="Recommended scholarships">
        <div className="flex items-center justify-between">
          <h2 className="t-h4 text-navy-950">Recommended for you</h2>
          <Link href="/matches" className="text-sm font-semibold text-global-blue hover:underline">All matches →</Link>
        </div>
        {recommendations.length === 0 ? (
          <div className="card mt-4 p-6 text-center">
            <p className="text-slate-600">No recommendations yet — complete your profile or explore scholarships.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/onboarding" className="btn-primary">Complete profile</Link>
              <Link href="/scholarships" className="btn-secondary">Explore scholarships</Link>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {recommendations.map((m) => (
              <div key={m.scholarship.slug} className="flex flex-col">
                <ScholarshipCard s={m.scholarship} />
                <div className="card mt-2 p-4 text-sm">
                  <p><strong className="text-navy-950">{m.label}</strong>
                    {m.score !== null && <> · fit score {m.score}/100 <span className="text-muted">(not a probability)</span></>}
                    {m.score === null && <> · score withheld — not enough profile data</>}</p>
                  {m.whyMatched.length > 0 && <p className="mt-1 text-slate-600">Why: {m.whyMatched.join(" · ")}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <SaveButton kind="scholarship" slug={m.scholarship.slug} title={m.scholarship.name}
                      href={`/scholarships/${m.scholarship.slug}`} provider={m.scholarship.provider}
                      country={m.scholarship.destination} deadline={m.scholarship.deadline} />
                    <button type="button" className="min-h-[44px] px-2 text-sm font-semibold text-muted hover:text-ink"
                      onClick={() => hideRec(m.scholarship.slug, m.scholarship.name)}>Not interested</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* W06 Saved items */}
        <section className="card p-6" aria-label="Saved opportunities">
          <div className="flex items-center justify-between">
            <h2 className="t-h5 text-navy-950">Saved opportunities</h2>
            <Link href="/saved" className="text-sm font-semibold text-global-blue hover:underline">Organize →</Link>
          </div>
          {saved.length === 0 ? (
            <>
              <p className="mt-2 text-sm text-slate-600">Save opportunities to compare and revisit them later.</p>
              <Link href="/search" className="btn-secondary mt-4">Find opportunities</Link>
            </>
          ) : (
            <ul className="mt-3 space-y-2">
              {saved.slice(0, 5).map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0">
                  <Link href={i.href} className="font-medium text-ink hover:text-global-blue">{i.title}</Link>
                  <span className="shrink-0 text-xs text-muted">{i.type} · {new Date(i.savedAt).toLocaleDateString("en-GB")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* W08 Recent activity */}
        <section className="card p-6" aria-label="Recent activity">
          <h2 className="t-h5 text-navy-950">Recent activity</h2>
          {(personal?.activity.length ?? 0) === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Your saves, reminders and profile updates will appear here. Activity is stored only on this device in preview.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {personal!.activity.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-700">{a.action}: {a.href
                    ? <Link href={a.href} className="font-medium text-ink hover:text-global-blue">{a.item}</Link>
                    : <span className="font-medium text-ink">{a.item}</span>}</span>
                  <span className="shrink-0 text-xs text-muted">{new Date(a.at).toLocaleDateString("en-GB")}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted">Opportunity data {OPPORTUNITY_VERSION} · matching rules {RULESET_VERSION}</p>
        </section>
      </div>
    </div>
  );
}

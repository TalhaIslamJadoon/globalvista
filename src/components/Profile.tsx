"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  GOALS, deleteAccount, profileCompleteness, readAccount, setSession, uid, writeAccount,
  type LocalAccount,
} from "@/lib/account";
import { scholarships } from "@/lib/data/scholarships";
import { readPersonal, logActivity } from "@/lib/personal";
import { DeadlineBadge } from "./ui";
import { SignInPrompt, useAccount } from "./Dashboard";
import { PreviewNotice } from "./Auth";

const TABS = [
  ["overview", "Overview"], ["personal", "Personal information"], ["education", "Education"],
  ["work", "Work experience"], ["skills", "Skills & languages"], ["study", "Study preferences"],
  ["career", "Career preferences"], ["other", "Other interests"], ["privacy", "Privacy & consent"],
] as const;
type Tab = (typeof TABS)[number][0];

const labelCls = "mb-1 block text-sm font-semibold text-ink";
function Text({ id, label, value, onChange, disabled, type = "text" }: {
  id: string; label: string; value: string; onChange: (v: string) => void; disabled: boolean; type?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <input id={id} type={type} value={value} disabled={disabled}
        onChange={(e) => onChange(e.target.value)} className="input disabled:bg-surface" />
    </div>
  );
}

export function ProfileDashboard() {
  const { account, ready } = useAccount();
  const params = useSearchParams();
  const router = useRouter();
  const initialTab = (TABS.some(([t]) => t === params.get("tab")) ? params.get("tab") : "overview") as Tab;
  const [tab, setTab] = useState<Tab>(initialTab);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<LocalAccount | null>(null);
  const [savedNote, setSavedNote] = useState("");

  useEffect(() => { if (account && !draft) setDraft(structuredClone(account)); }, [account, draft]);

  if (!ready) return <div className="gv-container py-14"><p className="text-muted">Loading profile…</p></div>;
  if (!account || !draft) return <SignInPrompt title="Your profile needs an account" next="/profile" />;

  const p = draft.profile;
  const dirty = JSON.stringify(draft.profile) !== JSON.stringify(account.profile)
    || draft.consents.marketing !== account.consents.marketing;
  const completeness = profileCompleteness(account.profile);
  const saved = readPersonal().saved;
  const upcoming = saved
    .filter((i) => i.type === "Scholarship")
    .map((i) => ({ i, s: scholarships.find((x) => x.slug === i.slug) }))
    .filter((x) => x.s?.deadline && new Date(x.s.deadline) >= new Date())
    .sort((a, b) => (a.s!.deadline! < b.s!.deadline! ? -1 : 1))
    .slice(0, 4);

  const switchTab = (t: Tab) => {
    if (editing && dirty && !window.confirm("You have unsaved changes. Leave this tab without saving?")) return;
    setEditing(false); setSavedNote(""); setDraft(structuredClone(readAccount() ?? account)); setTab(t);
  };
  const save = () => {
    writeAccount(draft);
    setEditing(false);
    setSavedNote(`Saved · last updated ${new Date().toLocaleString("en-GB")}`);
    logActivity("Updated profile", TABS.find(([t]) => t === tab)?.[1] ?? tab, "/profile");
  };
  const patch = (fn: (a: LocalAccount) => void) => {
    const next = structuredClone(draft); fn(next); setDraft(next);
  };
  const exportData = () => {
    const { passwordHash: _h, passwordSalt: _s, ...safe } = account;
    const blob = new Blob([JSON.stringify({ account: safe, personal: readPersonal() }, null, 2)],
      { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "globalvista-my-data.json"; a.click();
    URL.revokeObjectURL(url);
  };

  const editBar = tab !== "overview" && (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      {!editing ? (
        <button type="button" className="btn-primary !min-h-[44px] px-5 py-2" onClick={() => setEditing(true)}>Edit</button>
      ) : (
        <>
          <button type="button" className="btn-primary !min-h-[44px] px-5 py-2" onClick={save}>Save changes</button>
          <button type="button" className="btn-secondary !min-h-[44px] px-5 py-2"
            onClick={() => { setDraft(structuredClone(account)); setEditing(false); }}>Cancel</button>
          {dirty && <span className="text-sm font-medium text-warning" role="status">● Unsaved changes</span>}
        </>
      )}
      {savedNote && <span className="text-sm font-medium text-success" role="status">✓ {savedNote}</span>}
      <span className="ml-auto text-xs text-muted">Last updated {new Date(account.profile.updatedAt).toLocaleString("en-GB")}</span>
    </div>
  );

  return (
    <div className="gv-container py-8">
      <div className="flex flex-wrap items-center gap-4">
        <span aria-hidden className="flex h-16 w-16 items-center justify-center rounded-full bg-navy-950 text-2xl font-bold text-white">
          {(p.displayName || p.firstName || account.email).slice(0, 1).toUpperCase()}
        </span>
        <div>
          <h1 className="t-h3 text-navy-950">
            {p.displayName || [p.firstName, p.lastName].filter(Boolean).join(" ") || "Your profile"}
          </h1>
          <p className="text-sm text-muted">
            {account.email}
            {p.residenceCountry && <> · {p.residenceCity ? `${p.residenceCity}, ` : ""}{p.residenceCountry}</>}
            {" "}· profile {completeness}% complete
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {account.profile.goals.map((g) => (
              <span key={g} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-navy-950">
                {GOALS.find((x) => x.code === g)?.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4"><PreviewNotice /></div>
      {account.onboarding.status !== "completed" && (
        <p className="mt-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-950">
          ℹ️ Onboarding is incomplete — <Link href="/onboarding" className="font-semibold underline">resume where you left off</Link>.
          It never blocks public browsing.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Profile sections" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {TABS.map(([code, label]) => (
            <button key={code} type="button" aria-current={tab === code ? "page" : undefined}
              onClick={() => switchTab(code)}
              className={`min-h-[44px] shrink-0 rounded-lg px-4 py-2.5 text-left text-sm font-semibold transition ${
                tab === code ? "bg-global-blue text-white" : "bg-white text-ink ring-1 ring-line hover:ring-global-blue"}`}>
              {label}
            </button>
          ))}
        </nav>

        <section className="card p-6" aria-label={TABS.find(([t]) => t === tab)?.[1]}>
          {editBar}
          {tab === "overview" && (
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-ink">Profile completeness</span>
                  <span className="font-bold text-global-blue">{completeness}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface" role="progressbar"
                  aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completeness">
                  <div className="h-full bg-success" style={{ width: `${completeness}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">More detail improves match relevance. It is not a measure of eligibility or worth.</p>
              </div>
              <div>
                <h2 className="font-bold text-navy-950">Recommended next actions</h2>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {account.profile.education.length === 0 && <li><button type="button" className="font-semibold text-global-blue hover:underline" onClick={() => switchTab("education")}>Complete your education →</button></li>}
                  {account.profile.skills.length === 0 && <li><button type="button" className="font-semibold text-global-blue hover:underline" onClick={() => switchTab("skills")}>Add skills & languages →</button></li>}
                  {account.profile.studyPrefs.destinations.length === 0 && <li><button type="button" className="font-semibold text-global-blue hover:underline" onClick={() => switchTab("study")}>Set destination preferences →</button></li>}
                  <li><Link href="/matches" className="font-semibold text-global-blue hover:underline">Explore your matches →</Link></li>
                </ul>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <h2 className="font-bold text-navy-950">Recently saved</h2>
                  {saved.length === 0
                    ? <p className="mt-1 text-sm text-slate-600">Nothing saved yet. <Link href="/scholarships" className="font-semibold text-global-blue hover:underline">Find opportunities</Link></p>
                    : <ul className="mt-2 space-y-1.5 text-sm">{saved.slice(0, 4).map((i) => (
                        <li key={i.id}><Link href={i.href} className="text-ink hover:text-global-blue">{i.title}</Link>
                          <span className="text-muted"> · {i.type}</span></li>))}</ul>}
                </div>
                <div>
                  <h2 className="font-bold text-navy-950">Upcoming deadlines</h2>
                  {upcoming.length === 0
                    ? <p className="mt-1 text-sm text-slate-600">No upcoming deadlines in saved items.</p>
                    : <ul className="mt-2 space-y-2 text-sm">{upcoming.map(({ i, s }) => (
                        <li key={i.id}><Link href={i.href} className="text-ink hover:text-global-blue">{i.title}</Link>{" "}
                          <DeadlineBadge deadline={s!.deadline!} /></li>))}</ul>}
                </div>
              </div>
              <p className="text-xs text-muted">Private profile fields are never shown on public pages by default.</p>
            </div>
          )}

          {tab === "personal" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Text id="pf-first" label="First name" value={p.firstName} disabled={!editing} onChange={(v) => patch((a) => { a.profile.firstName = v; })} />
              <Text id="pf-middle" label="Middle name" value={p.middleName} disabled={!editing} onChange={(v) => patch((a) => { a.profile.middleName = v; })} />
              <Text id="pf-last" label="Last name" value={p.lastName} disabled={!editing} onChange={(v) => patch((a) => { a.profile.lastName = v; })} />
              <Text id="pf-display" label="Display name" value={p.displayName} disabled={!editing} onChange={(v) => patch((a) => { a.profile.displayName = v; })} />
              <Text id="pf-nat" label="Nationality" value={p.nationality} disabled={!editing} onChange={(v) => patch((a) => { a.profile.nationality = v; })} />
              <Text id="pf-res" label="Country of residence" value={p.residenceCountry} disabled={!editing} onChange={(v) => patch((a) => { a.profile.residenceCountry = v; })} />
              <Text id="pf-city" label="City of residence" value={p.residenceCity} disabled={!editing} onChange={(v) => patch((a) => { a.profile.residenceCity = v; })} />
              <Text id="pf-dob" label="Date of birth (optional)" type="date" value={p.dateOfBirth} disabled={!editing} onChange={(v) => patch((a) => { a.profile.dateOfBirth = v; })} />
              <Text id="pf-lang" label="Preferred language" value={p.preferredLanguage} disabled={!editing} onChange={(v) => patch((a) => { a.profile.preferredLanguage = v; })} />
              <Text id="pf-tz" label="Time zone" value={p.timezone} disabled={!editing} onChange={(v) => patch((a) => { a.profile.timezone = v; })} />
              <div className="sm:col-span-2">
                <span className={labelCls}>Goals</span>
                <div className="flex flex-wrap gap-2">
                  {GOALS.map((g) => {
                    const active = p.goals.includes(g.code);
                    return (
                      <button key={g.code} type="button" disabled={!editing} aria-pressed={active}
                        onClick={() => patch((a) => {
                          a.profile.goals = active ? a.profile.goals.filter((x) => x !== g.code) : [...a.profile.goals, g.code];
                        })}
                        className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-sm font-medium disabled:opacity-60 ${
                          active ? "bg-global-blue text-white" : "border border-line text-ink"}`}>
                        {g.icon} {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "education" && (
            <div className="space-y-4">
              {p.education.length === 0 && <p className="text-sm text-slate-600">No education records yet — they power scholarship matching.</p>}
              {p.education.map((ed, idx) => (
                <fieldset key={ed.id} className="rounded-xl border border-line p-4">
                  <legend className="px-1 text-sm font-bold">Record {idx + 1}</legend>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Text id={`pe-level-${ed.id}`} label="Level" value={ed.level} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].level = v; })} />
                    <Text id={`pe-qual-${ed.id}`} label="Qualification" value={ed.qualification} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].qualification = v; })} />
                    <Text id={`pe-field-${ed.id}`} label="Field of study" value={ed.fieldOfStudy} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].fieldOfStudy = v; })} />
                    <Text id={`pe-inst-${ed.id}`} label="Institution" value={ed.institutionName} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].institutionName = v; })} />
                    <Text id={`pe-grade-${ed.id}`} label="Grade / GPA" value={ed.gradeValue} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].gradeValue = v; })} />
                    <Text id={`pe-scale-${ed.id}`} label="Grading scale" value={ed.gradeScale} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].gradeScale = v; })} />
                    <Text id={`pe-status-${ed.id}`} label="Status" value={ed.status} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].status = v; })} />
                    <Text id={`pe-country-${ed.id}`} label="Country" value={ed.country} disabled={!editing} onChange={(v) => patch((a) => { a.profile.education[idx].country = v; })} />
                  </div>
                  {editing && (
                    <button type="button" className="mt-2 min-h-[44px] text-sm font-semibold text-error"
                      onClick={() => patch((a) => { a.profile.education.splice(idx, 1); })}>Remove record</button>
                  )}
                </fieldset>
              ))}
              {editing && (
                <button type="button" className="btn-secondary"
                  onClick={() => patch((a) => a.profile.education.unshift({
                    id: uid(), level: "", qualification: "", fieldOfStudy: "", institutionName: "",
                    country: "", startDate: "", endDate: "", status: "Completed", gradeValue: "", gradeScale: "",
                  }))}>+ Add education record</button>
              )}
            </div>
          )}

          {tab === "work" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Text id="pw-level" label="Experience level" value={p.experienceLevel} disabled={!editing} onChange={(v) => patch((a) => { a.profile.experienceLevel = v; })} />
                <Text id="pw-status" label="Employment status" value={p.employmentStatus} disabled={!editing} onChange={(v) => patch((a) => { a.profile.employmentStatus = v; })} />
                <Text id="pw-years" label="Years of experience" value={p.yearsExperience} disabled={!editing} onChange={(v) => patch((a) => { a.profile.yearsExperience = v; })} />
              </div>
              {p.experience.length === 0 && <p className="text-sm text-slate-600">No work records yet.</p>}
              {p.experience.map((ex, idx) => (
                <fieldset key={ex.id} className="rounded-xl border border-line p-4">
                  <legend className="px-1 text-sm font-bold">Work record {idx + 1}</legend>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Text id={`pw-emp-${ex.id}`} label="Employer" value={ex.employer} disabled={!editing} onChange={(v) => patch((a) => { a.profile.experience[idx].employer = v; })} />
                    <Text id={`pw-title-${ex.id}`} label="Job title" value={ex.jobTitle} disabled={!editing} onChange={(v) => patch((a) => { a.profile.experience[idx].jobTitle = v; })} />
                    <Text id={`pw-country-${ex.id}`} label="Country" value={ex.country} disabled={!editing} onChange={(v) => patch((a) => { a.profile.experience[idx].country = v; })} />
                    <Text id={`pw-desc-${ex.id}`} label="Description" value={ex.description} disabled={!editing} onChange={(v) => patch((a) => { a.profile.experience[idx].description = v; })} />
                  </div>
                  {editing && (
                    <button type="button" className="mt-2 min-h-[44px] text-sm font-semibold text-error"
                      onClick={() => patch((a) => { a.profile.experience.splice(idx, 1); })}>Remove record</button>
                  )}
                </fieldset>
              ))}
              {editing && (
                <button type="button" className="btn-secondary"
                  onClick={() => patch((a) => a.profile.experience.unshift({
                    id: uid(), employer: "", jobTitle: "", country: "", startDate: "", endDate: "",
                    currentlyWorking: false, description: "",
                  }))}>+ Add work record</button>
              )}
            </div>
          )}

          {tab === "skills" && (
            <div className="space-y-6">
              <div>
                <span className={labelCls}>Skills</span>
                <div className="flex flex-wrap gap-2">
                  {p.skills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-navy-950">
                      {s}
                      {editing && (
                        <button type="button" aria-label={`Remove skill ${s}`} className="px-1 text-error"
                          onClick={() => patch((a) => { a.profile.skills = a.profile.skills.filter((x) => x !== s); })}>✕</button>
                      )}
                    </span>
                  ))}
                  {p.skills.length === 0 && <span className="text-sm text-muted">No skills added.</span>}
                </div>
                {editing && (
                  <form className="mt-3 flex gap-2" onSubmit={(e) => {
                    e.preventDefault();
                    const input = e.currentTarget.elements.namedItem("skill") as HTMLInputElement;
                    if (input.value.trim()) patch((a) => { if (!a.profile.skills.includes(input.value.trim())) a.profile.skills.push(input.value.trim()); });
                    input.value = "";
                  }}>
                    <label htmlFor="new-skill" className="sr-only">Add a skill</label>
                    <input id="new-skill" name="skill" className="input flex-1" placeholder="Add a skill" />
                    <button type="submit" className="btn-secondary shrink-0">Add</button>
                  </form>
                )}
              </div>
              <div className="space-y-3">
                <span className={labelCls}>Languages</span>
                {p.languages.map((l, idx) => (
                  <div key={idx} className="grid gap-3 sm:grid-cols-3">
                    <Text id={`pl-lang-${idx}`} label="Language" value={l.language} disabled={!editing} onChange={(v) => patch((a) => { a.profile.languages[idx].language = v; })} />
                    <Text id={`pl-prof-${idx}`} label="Proficiency" value={l.proficiency} disabled={!editing} onChange={(v) => patch((a) => { a.profile.languages[idx].proficiency = v; })} />
                    <Text id={`pl-cert-${idx}`} label="Test / certificate" value={l.certification} disabled={!editing} onChange={(v) => patch((a) => { a.profile.languages[idx].certification = v; })} />
                  </div>
                ))}
                {editing && (
                  <button type="button" className="btn-secondary"
                    onClick={() => patch((a) => a.profile.languages.push({ language: "", proficiency: "", certification: "" }))}>
                    + Add language</button>
                )}
              </div>
            </div>
          )}

          {tab === "study" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Text id="ps-dest" label="Preferred destinations (comma separated)" value={p.studyPrefs.destinations.join(", ")} disabled={!editing}
                onChange={(v) => patch((a) => { a.profile.studyPrefs.destinations = v.split(",").map((x) => x.trim()).filter(Boolean); })} />
              <Text id="ps-level" label="Study level" value={p.studyPrefs.levels[0] ?? ""} disabled={!editing}
                onChange={(v) => patch((a) => { a.profile.studyPrefs.levels = v ? [v] : []; })} />
              <Text id="ps-subjects" label="Subjects" value={p.studyPrefs.subjects} disabled={!editing} onChange={(v) => patch((a) => { a.profile.studyPrefs.subjects = v; })} />
              <Text id="ps-mode" label="Study mode" value={p.studyPrefs.studyMode} disabled={!editing} onChange={(v) => patch((a) => { a.profile.studyPrefs.studyMode = v; })} />
              <Text id="ps-intake" label="Preferred intake" value={p.studyPrefs.intake} disabled={!editing} onChange={(v) => patch((a) => { a.profile.studyPrefs.intake = v; })} />
              <Text id="ps-funding" label="Funding requirement" value={p.studyPrefs.fundingNeed} disabled={!editing} onChange={(v) => patch((a) => { a.profile.studyPrefs.fundingNeed = v; })} />
              <Text id="ps-budget" label={`Max tuition budget / year (${p.studyPrefs.tuitionCurrency})`} type="number"
                value={p.studyPrefs.tuitionMax} disabled={!editing} onChange={(v) => patch((a) => { a.profile.studyPrefs.tuitionMax = v; })} />
              <Text id="ps-currency" label="Budget currency code" value={p.studyPrefs.tuitionCurrency} disabled={!editing}
                onChange={(v) => patch((a) => { a.profile.studyPrefs.tuitionCurrency = v.toUpperCase(); })} />
            </div>
          )}

          {tab === "career" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Text id="pc-roles" label="Target roles" value={p.careerPrefs.targetRoles} disabled={!editing} onChange={(v) => patch((a) => { a.profile.careerPrefs.targetRoles = v; })} />
              <Text id="pc-ind" label="Industries" value={p.careerPrefs.industries} disabled={!editing} onChange={(v) => patch((a) => { a.profile.careerPrefs.industries = v; })} />
              <Text id="pc-type" label="Job type" value={p.careerPrefs.jobTypes} disabled={!editing} onChange={(v) => patch((a) => { a.profile.careerPrefs.jobTypes = v; })} />
              <Text id="pc-loc" label="Preferred locations" value={p.careerPrefs.locations} disabled={!editing} onChange={(v) => patch((a) => { a.profile.careerPrefs.locations = v; })} />
              <Text id="pc-salary" label={`Minimum monthly salary (${p.careerPrefs.salaryCurrency})`} type="number"
                value={p.careerPrefs.salaryMin} disabled={!editing} onChange={(v) => patch((a) => { a.profile.careerPrefs.salaryMin = v; })} />
              <Text id="pc-reloc" label="Relocation willingness" value={p.careerPrefs.relocation} disabled={!editing} onChange={(v) => patch((a) => { a.profile.careerPrefs.relocation = v; })} />
            </div>
          )}

          {tab === "other" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Text id="po-interests" label="Travel / business / volunteering interests" value={p.otherPrefs.interests} disabled={!editing} onChange={(v) => patch((a) => { a.profile.otherPrefs.interests = v; })} />
              <Text id="po-regions" label="Preferred regions" value={p.otherPrefs.regions} disabled={!editing} onChange={(v) => patch((a) => { a.profile.otherPrefs.regions = v; })} />
              <Text id="po-budget" label={`Budget (${p.otherPrefs.budgetCurrency})`} value={p.otherPrefs.budget} disabled={!editing} onChange={(v) => patch((a) => { a.profile.otherPrefs.budget = v; })} />
              <Text id="po-notes" label="Notes" value={p.otherPrefs.notes} disabled={!editing} onChange={(v) => patch((a) => { a.profile.otherPrefs.notes = v; })} />
            </div>
          )}

          {tab === "privacy" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-bold text-navy-950">Consent</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Terms & Privacy: accepted {new Date(account.consents.capturedAt).toLocaleDateString("en-GB")}
                  {" "}(policy {account.consents.policyVersion}).
                </p>
                <label className="mt-2 flex min-h-[44px] items-center gap-3 text-sm text-slate-700">
                  <input type="checkbox" checked={draft.consents.marketing} disabled={!editing}
                    className="h-5 w-5 accent-[#155EEF]"
                    onChange={(e) => patch((a) => { a.consents.marketing = e.target.checked; })} />
                  Marketing emails (optional, separate from terms)
                </label>
                {([["deadlineAlerts", "Deadline alerts"], ["savedSearchAlerts", "Saved-search alerts"],
                   ["productUpdates", "Product updates"]] as const).map(([key, label]) => (
                  <label key={key} className="flex min-h-[44px] items-center gap-3 text-sm text-slate-700">
                    <input type="checkbox" checked={p.notifications[key]} disabled={!editing}
                      className="h-5 w-5 accent-[#155EEF]"
                      onChange={(e) => patch((a) => { a.profile.notifications[key] = e.target.checked; })} />
                    {label}
                  </label>
                ))}
              </div>
              <div>
                <h2 className="font-bold text-navy-950">Account security</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Email verification, multi-factor authentication (AUTH-006), active-session management and
                  security events (AUTH-007) activate with the accounts launch — designed, not fake-enabled.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Link href="/reset-password" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm">Change password</Link>
                  <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm"
                    onClick={() => { setSession(false); router.push("/"); }}>Log out</button>
                </div>
              </div>
              <div>
                <h2 className="font-bold text-navy-950">Your data</h2>
                <p className="mt-1 text-sm text-slate-600">
                  In preview, your account and profile live only on this device. Export a copy anytime;
                  deleting removes the local account and profile immediately.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="button" className="btn-secondary !min-h-[44px] px-4 py-2 text-sm" onClick={exportData}>
                    Export my data (JSON)</button>
                  <button type="button" className="min-h-[44px] rounded-lg border border-error px-4 py-2 text-sm font-semibold text-error hover:bg-red-50"
                    onClick={() => {
                      if (window.confirm("Delete your local GlobalVista account and profile from this device? This cannot be undone.")) {
                        deleteAccount();
                        router.push("/");
                      }
                    }}>
                    Delete local account & profile</button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

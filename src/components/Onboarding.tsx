"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  GOALS, MSG, profileCompleteness, readAccount, readSession, uid, writeAccount,
  type GoalCode, type LocalAccount, type UserEducation, type UserExperience,
} from "@/lib/account";
import { countries } from "@/lib/data/countries";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import { useCurrency } from "./Currency";
import { PreviewNotice } from "./Auth";

const STEPS = ["Welcome & goals", "Basic information", "Education", "Work & skills", "Preferences", "Review & finish"];
const COUNTRY_NAMES = ["Pakistan", "India", "Bangladesh", "Nepal", "Sri Lanka", "United Arab Emirates",
  "Saudi Arabia", "Qatar", "Kuwait", "Oman", ...countries.map((c) => c.name), "Malaysia", "Other"];

const labelCls = "mb-1 block text-sm font-semibold text-ink";
function Text({ id, label, value, onChange, type = "text", placeholder, required }: {
  id: string; label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}{required && " *"}</label>
      <input id={id} type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} className="input" />
    </div>
  );
}
function Select({ id, label, value, onChange, options }: {
  id: string; label: string; value: string; onChange: (v: string) => void; options: string[];
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="input">
        <option value="">Select…</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

export function Onboarding() {
  const router = useRouter();
  const { currency } = useCurrency();
  const [account, setAccount] = useState<LocalAccount | null>(null);
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    const acc = readAccount();
    setAccount(acc);
    if (acc) setStep(Math.min(6, Math.max(1, acc.onboarding.currentStep || 1)));
  }, []);

  if (!account) {
    return (
      <div className="gv-container py-14">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <h1 className="t-h3 text-navy-950">Create your free account first</h1>
          <p className="mt-2 text-slate-600">Onboarding builds your unified profile for matching. Public browsing stays open without an account.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/register?next=/onboarding" className="btn-primary">Create Free Account</Link>
            <Link href="/login?next=/onboarding" className="btn-secondary">Login</Link>
          </div>
        </div>
      </div>
    );
  }

  const p = account.profile;
  const save = (next: LocalAccount, nextStep?: number) => {
    if (nextStep) {
      next.onboarding.currentStep = nextStep;
      next.onboarding.completedSteps = [...new Set([...next.onboarding.completedSteps, step])];
    }
    next.onboarding.updatedAt = new Date().toISOString();
    writeAccount(next);
    setAccount({ ...next });
  };
  const patch = (fn: (a: LocalAccount) => void) => {
    const next = structuredClone(account);
    fn(next);
    save(next);
  };
  const go = (n: number) => { setError(""); save(structuredClone(account), n); setStep(n); window.scrollTo({ top: 0 }); };

  function validateStep(): boolean {
    if (step === 2) {
      if (p.firstName.trim().length < 2 || p.lastName.trim().length < 2) {
        setError(`${MSG.required} (first and last name, at least 2 characters each)`); return false;
      }
    }
    if (step === 3) {
      for (const ed of p.education) {
        if (ed.startDate && ed.endDate && ed.endDate < ed.startDate) { setError(MSG.invalidDateRange); return false; }
        if (ed.gradeValue && !ed.gradeScale) { setError("Add the grading scale for the grade you entered — grades are stored with their scale."); return false; }
      }
    }
    if (step === 4) {
      for (const ex of p.experience) {
        if (ex.startDate && ex.endDate && !ex.currentlyWorking && ex.endDate < ex.startDate) {
          setError(MSG.invalidDateRange); return false;
        }
      }
    }
    return true;
  }

  const showEducation = p.goals.includes("study") || p.goals.includes("scholarships") || p.goals.length === 0;
  const showWork = p.goals.includes("jobs") || p.goals.length === 0;
  const completeness = profileCompleteness(p);

  return (
    <div className="gv-container py-10">
      <div className="mx-auto max-w-[800px]">
        <h1 className="t-h2 text-navy-950">Build your GlobalVista profile</h1>
        <p className="mt-2 text-slate-600">
          Only what your goals need — skip anything non-essential and resume anytime. Progress autosaves on this device.
        </p>
        <div className="mt-4"><PreviewNotice /></div>
        {!readSession() && (
          <p className="mt-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-950">
            ℹ️ You are continuing a saved profile on this device. <Link href="/login?next=/onboarding" className="font-semibold underline">Log in</Link> to confirm it is you.
          </p>
        )}

        {/* Stepper (desktop) / compact progress (mobile) */}
        <ol className="mt-8 hidden gap-1 md:flex" aria-label="Onboarding progress">
          {STEPS.map((label, i) => (
            <li key={label} className="flex-1">
              <button type="button" onClick={() => go(i + 1)} aria-current={step === i + 1 ? "step" : undefined}
                className={`w-full rounded-lg px-2 py-2 text-center text-xs font-semibold transition ${
                  step === i + 1 ? "bg-global-blue text-white"
                  : account.onboarding.completedSteps.includes(i + 1) ? "bg-emerald-50 text-success"
                  : "bg-surface text-muted"}`}>
                {account.onboarding.completedSteps.includes(i + 1) && step !== i + 1 ? "✓ " : `${i + 1}. `}{label}
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-8 md:hidden">
          <p className="text-sm font-semibold text-ink">Step {step} of 6 — {STEPS[step - 1]}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface" role="progressbar"
            aria-valuenow={step} aria-valuemin={1} aria-valuemax={6} aria-label="Onboarding progress">
            <div className="h-full bg-global-blue transition-all" style={{ width: `${(step / 6) * 100}%` }} />
          </div>
        </div>

        <div className="card mt-6 p-6 pb-28 sm:p-8 md:pb-8">
          {step === 1 && (
            <section>
              <h2 className="t-h4 text-navy-950">What would you like to explore with GlobalVista?</h2>
              <p className="mt-1 text-sm text-muted">Choose as many as you like — you are never locked into one account type.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {GOALS.map((g) => {
                  const active = p.goals.includes(g.code);
                  return (
                    <button key={g.code} type="button" aria-pressed={active}
                      onClick={() => patch((a) => {
                        a.profile.goals = active
                          ? a.profile.goals.filter((x) => x !== g.code)
                          : [...a.profile.goals, g.code as GoalCode];
                      })}
                      className={`flex min-h-[56px] items-center gap-3 rounded-xl border p-4 text-left font-semibold transition ${
                        active ? "border-global-blue bg-blue-50 text-navy-950" : "border-line bg-white text-ink hover:border-global-blue"}`}>
                      <span className="text-2xl" aria-hidden>{g.icon}</span>{g.label}
                      {active && <span className="ml-auto text-global-blue" aria-hidden>✓</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <h2 className="t-h4 text-navy-950">Basic information</h2>
              <p className="mt-1 text-sm text-muted">
                We never ask for passport or national ID numbers, or your full address, during onboarding.
                Nationality and residence help with eligibility information.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Text id="firstName" label="First name" required value={p.firstName} onChange={(v) => patch((a) => { a.profile.firstName = v; })} />
                <Text id="middleName" label="Middle name (optional)" value={p.middleName} onChange={(v) => patch((a) => { a.profile.middleName = v; })} />
                <Text id="lastName" label="Last name" required value={p.lastName} onChange={(v) => patch((a) => { a.profile.lastName = v; })} />
                <Text id="displayName" label="Preferred display name (optional)" value={p.displayName} onChange={(v) => patch((a) => { a.profile.displayName = v; })} />
                <Select id="nationality" label="Nationality" value={p.nationality} onChange={(v) => patch((a) => { a.profile.nationality = v; })} options={COUNTRY_NAMES} />
                <Select id="residence" label="Country of residence" value={p.residenceCountry} onChange={(v) => patch((a) => { a.profile.residenceCountry = v; })} options={COUNTRY_NAMES} />
                <Text id="city" label="City of residence (optional)" value={p.residenceCity} onChange={(v) => patch((a) => { a.profile.residenceCity = v; })} />
                <Text id="dob" label="Date of birth (only if age eligibility matters)" type="date" value={p.dateOfBirth} onChange={(v) => patch((a) => { a.profile.dateOfBirth = v; })} />
                <Select id="lang" label="Preferred language" value={p.preferredLanguage} onChange={(v) => patch((a) => { a.profile.preferredLanguage = v; })} options={["English", "Urdu", "Arabic", "Hindi", "Other"]} />
                <Text id="tz" label="Time zone (optional)" value={p.timezone} placeholder="Asia/Karachi" onChange={(v) => patch((a) => { a.profile.timezone = v; })} />
              </div>
            </section>
          )}

          {step === 3 && (
            <section>
              <h2 className="t-h4 text-navy-950">Education background</h2>
              {!showEducation && <p className="mt-1 text-sm text-muted">Optional for your selected goals — add it if it helps, or skip.</p>}
              <div className="mt-5 space-y-4">
                {p.education.map((ed, idx) => (
                  <fieldset key={ed.id} className="rounded-xl border border-line p-4">
                    <legend className="px-1 text-sm font-bold text-ink">Education record {idx + 1}</legend>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Select id={`ed-level-${ed.id}`} label="Education level" value={ed.level}
                        onChange={(v) => patch((a) => { a.profile.education[idx].level = v; })}
                        options={["Secondary", "Diploma", "Bachelor's", "Master's", "Doctorate", "Other"]} />
                      <Text id={`ed-qual-${ed.id}`} label="Qualification" value={ed.qualification}
                        onChange={(v) => patch((a) => { a.profile.education[idx].qualification = v; })} placeholder="BS Computer Science" />
                      <Text id={`ed-field-${ed.id}`} label="Field of study" value={ed.fieldOfStudy}
                        onChange={(v) => patch((a) => { a.profile.education[idx].fieldOfStudy = v; })} />
                      <Text id={`ed-inst-${ed.id}`} label="Institution name" value={ed.institutionName}
                        onChange={(v) => patch((a) => { a.profile.education[idx].institutionName = v; })} />
                      <Select id={`ed-country-${ed.id}`} label="Country of institution" value={ed.country}
                        onChange={(v) => patch((a) => { a.profile.education[idx].country = v; })} options={COUNTRY_NAMES} />
                      <Select id={`ed-status-${ed.id}`} label="Current status" value={ed.status}
                        onChange={(v) => patch((a) => { a.profile.education[idx].status = v; })}
                        options={["Completed", "Ongoing", "Discontinued"]} />
                      <Text id={`ed-start-${ed.id}`} label="Start (month/year)" type="month" value={ed.startDate}
                        onChange={(v) => patch((a) => { a.profile.education[idx].startDate = v; })} />
                      <Text id={`ed-end-${ed.id}`} label="End (month/year)" type="month" value={ed.endDate}
                        onChange={(v) => patch((a) => { a.profile.education[idx].endDate = v; })} />
                      <Text id={`ed-grade-${ed.id}`} label="Grade / GPA value" value={ed.gradeValue}
                        onChange={(v) => patch((a) => { a.profile.education[idx].gradeValue = v; })} placeholder="3.4" />
                      <Select id={`ed-scale-${ed.id}`} label="Grading scale" value={ed.gradeScale}
                        onChange={(v) => patch((a) => { a.profile.education[idx].gradeScale = v; })}
                        options={["CGPA 4.0", "CGPA 5.0", "Percentage", "UK honours class", "Other"]} />
                    </div>
                    <button type="button" className="mt-3 min-h-[44px] text-sm font-semibold text-error"
                      onClick={() => patch((a) => { a.profile.education.splice(idx, 1); })}>
                      Remove this record
                    </button>
                  </fieldset>
                ))}
                <button type="button" className="btn-secondary"
                  onClick={() => patch((a) => {
                    const rec: UserEducation = { id: uid(), level: "", qualification: "", fieldOfStudy: "",
                      institutionName: "", country: "", startDate: "", endDate: "", status: "Completed",
                      gradeValue: "", gradeScale: "" };
                    a.profile.education.unshift(rec);
                  })}>
                  + Add education record
                </button>
                <p className="text-xs text-muted">Grades are stored with their scale and never compared across systems without conversion context.</p>
              </div>
            </section>
          )}

          {step === 4 && (
            <section>
              <h2 className="t-h4 text-navy-950">Work experience, skills & languages</h2>
              {!showWork && <p className="mt-1 text-sm text-muted">Optional for your selected goals — add it if it helps, or skip.</p>}
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <Select id="expLevel" label="Experience level" value={p.experienceLevel}
                  onChange={(v) => patch((a) => { a.profile.experienceLevel = v; })}
                  options={["Student", "Entry level", "Mid level", "Senior", "Executive"]} />
                <Select id="empStatus" label="Employment status" value={p.employmentStatus}
                  onChange={(v) => patch((a) => { a.profile.employmentStatus = v; })}
                  options={["Employed", "Self-employed", "Unemployed", "Student", "Other"]} />
                <Text id="yearsExp" label="Years of experience" type="number" value={p.yearsExperience}
                  onChange={(v) => patch((a) => { a.profile.yearsExperience = v; })} />
              </div>
              <div className="mt-5 space-y-4">
                {p.experience.map((ex, idx) => (
                  <fieldset key={ex.id} className="rounded-xl border border-line p-4">
                    <legend className="px-1 text-sm font-bold text-ink">Work record {idx + 1}</legend>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Text id={`ex-emp-${ex.id}`} label="Employer" value={ex.employer}
                        onChange={(v) => patch((a) => { a.profile.experience[idx].employer = v; })} />
                      <Text id={`ex-title-${ex.id}`} label="Job title" value={ex.jobTitle}
                        onChange={(v) => patch((a) => { a.profile.experience[idx].jobTitle = v; })} />
                      <Select id={`ex-country-${ex.id}`} label="Country" value={ex.country}
                        onChange={(v) => patch((a) => { a.profile.experience[idx].country = v; })} options={COUNTRY_NAMES} />
                      <Text id={`ex-start-${ex.id}`} label="Start (month/year)" type="month" value={ex.startDate}
                        onChange={(v) => patch((a) => { a.profile.experience[idx].startDate = v; })} />
                      {!ex.currentlyWorking && (
                        <Text id={`ex-end-${ex.id}`} label="End (month/year)" type="month" value={ex.endDate}
                          onChange={(v) => patch((a) => { a.profile.experience[idx].endDate = v; })} />
                      )}
                      <label className="flex min-h-[44px] items-center gap-2 text-sm font-medium text-slate-700">
                        <input type="checkbox" checked={ex.currentlyWorking} className="h-5 w-5 accent-[#155EEF]"
                          onChange={(e) => patch((a) => { a.profile.experience[idx].currentlyWorking = e.target.checked; })} />
                        Currently working here
                      </label>
                    </div>
                    <button type="button" className="mt-2 min-h-[44px] text-sm font-semibold text-error"
                      onClick={() => patch((a) => { a.profile.experience.splice(idx, 1); })}>Remove this record</button>
                  </fieldset>
                ))}
                <button type="button" className="btn-secondary"
                  onClick={() => patch((a) => {
                    const rec: UserExperience = { id: uid(), employer: "", jobTitle: "", country: "",
                      startDate: "", endDate: "", currentlyWorking: false, description: "" };
                    a.profile.experience.unshift(rec);
                  })}>+ Add work record</button>
              </div>

              <div className="mt-7">
                <label htmlFor="skillInput" className={labelCls}>Skills</label>
                <div className="flex gap-2">
                  <input id="skillInput" value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="e.g. Data analysis" className="input flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && skillInput.trim()) {
                        e.preventDefault();
                        patch((a) => { if (!a.profile.skills.includes(skillInput.trim())) a.profile.skills.push(skillInput.trim()); });
                        setSkillInput("");
                      }
                    }} />
                  <button type="button" className="btn-secondary shrink-0"
                    onClick={() => {
                      if (!skillInput.trim()) return;
                      patch((a) => { if (!a.profile.skills.includes(skillInput.trim())) a.profile.skills.push(skillInput.trim()); });
                      setSkillInput("");
                    }}>Add</button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {p.skills.map((s) => (
                    <button key={s} type="button" aria-label={`Remove skill ${s}`}
                      onClick={() => patch((a) => { a.profile.skills = a.profile.skills.filter((x) => x !== s); })}
                      className="min-h-[36px] rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-navy-950">
                      {s} ✕
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 space-y-3">
                <h3 className="font-bold text-ink">Languages</h3>
                {p.languages.map((lang, idx) => (
                  <div key={idx} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
                    <Text id={`lang-${idx}`} label="Language" value={lang.language}
                      onChange={(v) => patch((a) => { a.profile.languages[idx].language = v; })} placeholder="English" />
                    <Select id={`lang-prof-${idx}`} label="Proficiency" value={lang.proficiency}
                      onChange={(v) => patch((a) => { a.profile.languages[idx].proficiency = v; })}
                      options={["Basic", "Conversational", "Professional", "Fluent", "Native"]} />
                    <Text id={`lang-cert-${idx}`} label="Test / certificate (optional)" value={lang.certification}
                      onChange={(v) => patch((a) => { a.profile.languages[idx].certification = v; })} placeholder="IELTS 6.5" />
                    <button type="button" aria-label="Remove language"
                      className="min-h-[44px] self-end text-sm font-semibold text-error"
                      onClick={() => patch((a) => { a.profile.languages.splice(idx, 1); })}>Remove</button>
                  </div>
                ))}
                <button type="button" className="btn-secondary"
                  onClick={() => patch((a) => { a.profile.languages.push({ language: "", proficiency: "", certification: "" }); })}>
                  + Add language
                </button>
              </div>
            </section>
          )}

          {step === 5 && (
            <section className="space-y-8">
              <h2 className="t-h4 text-navy-950">Your preferences</h2>
              {(p.goals.includes("study") || p.goals.includes("scholarships") || p.goals.length === 0) && (
                <fieldset>
                  <legend className="font-bold text-ink">Study & funding</legend>
                  <div className="mt-3">
                    <span className={labelCls}>Preferred destination countries</span>
                    <div className="flex flex-wrap gap-2">
                      {countries.map((c) => {
                        const active = p.studyPrefs.destinations.includes(c.name);
                        return (
                          <button key={c.slug} type="button" aria-pressed={active}
                            onClick={() => patch((a) => {
                              a.profile.studyPrefs.destinations = active
                                ? a.profile.studyPrefs.destinations.filter((x) => x !== c.name)
                                : [...a.profile.studyPrefs.destinations, c.name];
                            })}
                            className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                              active ? "bg-global-blue text-white" : "border border-line bg-white text-ink hover:border-global-blue"}`}>
                            {c.flag} {c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Select id="prefLevel" label="Study level" value={p.studyPrefs.levels[0] ?? ""}
                      onChange={(v) => patch((a) => { a.profile.studyPrefs.levels = v ? [v] : []; })}
                      options={["Bachelor's", "Master's", "PhD", "Diploma", "Short course"]} />
                    <Text id="prefSubjects" label="Subjects of interest" value={p.studyPrefs.subjects}
                      onChange={(v) => patch((a) => { a.profile.studyPrefs.subjects = v; })} placeholder="Computer science, AI" />
                    <Select id="prefMode" label="Study mode" value={p.studyPrefs.studyMode}
                      onChange={(v) => patch((a) => { a.profile.studyPrefs.studyMode = v; })}
                      options={["On campus", "Online", "Hybrid", "No preference"]} />
                    <Text id="prefIntake" label="Preferred intake" value={p.studyPrefs.intake}
                      onChange={(v) => patch((a) => { a.profile.studyPrefs.intake = v; })} placeholder="September 2027" />
                    <div>
                      <label htmlFor="tuitionMax" className={labelCls}>Maximum tuition budget (per year)</label>
                      <div className="flex gap-2">
                        <input id="tuitionMax" type="number" min="0" value={p.studyPrefs.tuitionMax}
                          onChange={(e) => patch((a) => { a.profile.studyPrefs.tuitionMax = e.target.value; })}
                          className="input flex-1" placeholder="0 = fully funded only" />
                        <select aria-label="Budget currency" value={p.studyPrefs.tuitionCurrency || currency}
                          onChange={(e) => patch((a) => { a.profile.studyPrefs.tuitionCurrency = e.target.value; })}
                          className="input w-28 shrink-0">
                          {SUPPORTED_CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                      <p className="mt-1 text-xs text-muted">Stored with its currency code — never assumed.</p>
                    </div>
                    <Select id="fundingNeed" label="Funding requirement" value={p.studyPrefs.fundingNeed}
                      onChange={(v) => patch((a) => { a.profile.studyPrefs.fundingNeed = v; })}
                      options={["Fully funded only", "Partial funding OK", "Self-funded", "Not sure yet"]} />
                  </div>
                </fieldset>
              )}
              {(p.goals.includes("jobs") || p.goals.length === 0) && (
                <fieldset>
                  <legend className="font-bold text-ink">Career</legend>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Text id="targetRoles" label="Target roles" value={p.careerPrefs.targetRoles}
                      onChange={(v) => patch((a) => { a.profile.careerPrefs.targetRoles = v; })} />
                    <Text id="industries" label="Industries" value={p.careerPrefs.industries}
                      onChange={(v) => patch((a) => { a.profile.careerPrefs.industries = v; })} />
                    <Select id="jobTypes" label="Job type" value={p.careerPrefs.jobTypes}
                      onChange={(v) => patch((a) => { a.profile.careerPrefs.jobTypes = v; })}
                      options={["Full-time", "Part-time", "Contract", "Remote", "Internship", "Any"]} />
                    <Text id="jobLocations" label="Preferred locations" value={p.careerPrefs.locations}
                      onChange={(v) => patch((a) => { a.profile.careerPrefs.locations = v; })} />
                    <div>
                      <label htmlFor="salaryMin" className={labelCls}>Minimum salary (monthly)</label>
                      <div className="flex gap-2">
                        <input id="salaryMin" type="number" min="0" value={p.careerPrefs.salaryMin}
                          onChange={(e) => patch((a) => { a.profile.careerPrefs.salaryMin = e.target.value; })}
                          className="input flex-1" />
                        <select aria-label="Salary currency" value={p.careerPrefs.salaryCurrency || currency}
                          onChange={(e) => patch((a) => { a.profile.careerPrefs.salaryCurrency = e.target.value; })}
                          className="input w-28 shrink-0">
                          {SUPPORTED_CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                    <Select id="relocation" label="Willing to relocate?" value={p.careerPrefs.relocation}
                      onChange={(v) => patch((a) => { a.profile.careerPrefs.relocation = v; })}
                      options={["Yes", "No", "Depends on offer"]} />
                  </div>
                </fieldset>
              )}
              {(p.goals.some((g) => ["travel", "business", "volunteering", "hajj-umrah", "visa"].includes(g))) && (
                <fieldset>
                  <legend className="font-bold text-ink">Travel, business & other interests</legend>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Text id="otherInterests" label="Interests / purpose" value={p.otherPrefs.interests}
                      onChange={(v) => patch((a) => { a.profile.otherPrefs.interests = v; })} />
                    <Text id="otherRegions" label="Preferred countries / regions" value={p.otherPrefs.regions}
                      onChange={(v) => patch((a) => { a.profile.otherPrefs.regions = v; })} />
                    <Text id="otherNotes" label="Anything else we should know? (optional)" value={p.otherPrefs.notes}
                      onChange={(v) => patch((a) => { a.profile.otherPrefs.notes = v; })} />
                  </div>
                </fieldset>
              )}
              <fieldset>
                <legend className="font-bold text-ink">Notifications</legend>
                <div className="mt-2 space-y-1">
                  {([["deadlineAlerts", "Deadline alerts for saved opportunities"],
                     ["savedSearchAlerts", "Saved-search alerts"],
                     ["productUpdates", "Product updates"]] as const).map(([key, label]) => (
                    <label key={key} className="flex min-h-[44px] items-center gap-3 text-sm text-slate-700">
                      <input type="checkbox" checked={p.notifications[key]} className="h-5 w-5 accent-[#155EEF]"
                        onChange={(e) => patch((a) => { a.profile.notifications[key] = e.target.checked; })} />
                      {label}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted">Marketing consent is separate and managed in Privacy & consent.</p>
              </fieldset>
            </section>
          )}

          {step === 6 && (
            <section>
              <h2 className="t-h4 text-navy-950">Review & finish</h2>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">Profile completeness</span>
                  <span className="font-bold text-global-blue">{completeness}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface" role="progressbar"
                  aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completeness">
                  <div className="h-full bg-success transition-all" style={{ width: `${completeness}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">An information indicator only — not a measure of eligibility. You can add more anytime.</p>
              </div>
              <dl className="mt-6 space-y-4">
                {[
                  ["Goals", p.goals.map((g) => GOALS.find((x) => x.code === g)?.label).filter(Boolean).join(", ") || "None selected", 1],
                  ["Basic information", [p.firstName, p.lastName].filter(Boolean).join(" ") + (p.nationality ? ` · ${p.nationality}` : "") + (p.residenceCountry ? ` · lives in ${p.residenceCountry}` : ""), 2],
                  ["Education", p.education.length ? p.education.map((e) => e.qualification || e.level).filter(Boolean).join("; ") : "No records", 3],
                  ["Experience, skills & languages",
                    [p.experience.length ? `${p.experience.length} work record(s)` : "",
                     p.skills.length ? `Skills: ${p.skills.join(", ")}` : "",
                     p.languages.length ? `Languages: ${p.languages.map((l) => l.language).filter(Boolean).join(", ")}` : ""]
                      .filter(Boolean).join(" · ") || "Nothing added", 4],
                  ["Preferences",
                    [p.studyPrefs.destinations.length ? `Destinations: ${p.studyPrefs.destinations.join(", ")}` : "",
                     p.studyPrefs.levels[0] ? `Level: ${p.studyPrefs.levels[0]}` : "",
                     p.careerPrefs.targetRoles ? `Roles: ${p.careerPrefs.targetRoles}` : ""]
                      .filter(Boolean).join(" · ") || "Nothing added", 5],
                ].map(([title, value, target]) => (
                  <div key={title as string} className="flex items-start justify-between gap-4 border-b border-line pb-3">
                    <div>
                      <dt className="text-sm font-bold text-ink">{title}</dt>
                      <dd className="mt-0.5 text-sm text-slate-600">{value || "—"}</dd>
                    </div>
                    <button type="button" onClick={() => go(target as number)}
                      className="min-h-[44px] shrink-0 text-sm font-semibold text-global-blue hover:underline">Edit</button>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-muted">
                Consent: Terms & Privacy accepted · Marketing emails {account.consents.marketing ? "on" : "off"} (change anytime in Privacy & consent).
              </p>
            </section>
          )}

          {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm font-medium text-error">⚠ {error}</p>}
        </div>

        {/* Sticky mobile actions / desktop actions */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-4 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0 md:pt-6">
          <div className="mx-auto flex max-w-[800px] flex-wrap items-center gap-3">
            {step > 1 && <button type="button" className="btn-secondary" onClick={() => go(step - 1)}>← Back</button>}
            {step < 6 && (
              <>
                <button type="button" className="btn-primary flex-1 sm:flex-none"
                  onClick={() => { if (validateStep()) go(step + 1); }}>
                  Continue
                </button>
                <button type="button" className="min-h-[44px] px-3 font-semibold text-muted hover:text-global-blue"
                  onClick={() => go(step + 1)}>
                  Skip for now
                </button>
              </>
            )}
            {step === 6 && (
              <>
                <button type="button" className="btn-primary flex-1 sm:flex-none"
                  onClick={() => {
                    const next = structuredClone(account);
                    next.onboarding.status = "completed";
                    next.onboarding.completedSteps = [1, 2, 3, 4, 5, 6];
                    save(next, 6);
                    router.push("/dashboard");
                  }}>
                  Finish and go to dashboard
                </button>
                <button type="button" className="min-h-[44px] px-3 font-semibold text-muted hover:text-global-blue"
                  onClick={() => router.push("/dashboard")}>
                  Save and finish later
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

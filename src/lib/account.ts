/**
 * Module 02 local-first account preview.
 * No backend exists yet: the account + unified profile live on this device
 * (localStorage), password stored only as a salted SHA-256 hash via
 * WebCrypto — never plaintext. Types mirror Module 02 section 8 schema so
 * the NestJS/PostgreSQL phase can adopt them as the API contract.
 * Backend phase replaces hashing with Argon2id, sessions with HttpOnly
 * cookies, and activates email verification tokens + MFA.
 */

export type GoalCode =
  | "study" | "scholarships" | "jobs" | "visa" | "travel"
  | "business" | "volunteering" | "hajj-umrah" | "exploring";

export const GOALS: { code: GoalCode; label: string; icon: string }[] = [
  { code: "study", label: "Study abroad", icon: "🎓" },
  { code: "scholarships", label: "Scholarships / funding", icon: "🏆" },
  { code: "jobs", label: "International jobs", icon: "💼" },
  { code: "visa", label: "Visa / immigration information", icon: "🛂" },
  { code: "travel", label: "Travel / tourism", icon: "✈️" },
  { code: "business", label: "Business / investment", icon: "📈" },
  { code: "volunteering", label: "Volunteering / exchange", icon: "🤝" },
  { code: "hajj-umrah", label: "Hajj / Umrah", icon: "🕋" },
  { code: "exploring", label: "Just exploring", icon: "🧭" },
];

export interface UserEducation {
  id: string; level: string; qualification: string; fieldOfStudy: string;
  institutionName: string; country: string; startDate: string; endDate: string;
  status: string; gradeValue: string; gradeScale: string;
}
export interface UserExperience {
  id: string; employer: string; jobTitle: string; country: string;
  startDate: string; endDate: string; currentlyWorking: boolean; description: string;
}
export interface UserLanguage { language: string; proficiency: string; certification: string }

export interface UserProfile {
  firstName: string; middleName: string; lastName: string; displayName: string;
  dateOfBirth: string; nationality: string; residenceCountry: string; residenceCity: string;
  preferredLanguage: string; timezone: string;
  goals: GoalCode[];
  education: UserEducation[];
  experience: UserExperience[];
  experienceLevel: string; employmentStatus: string; yearsExperience: string;
  skills: string[]; languages: UserLanguage[];
  studyPrefs: {
    destinations: string[]; levels: string[]; subjects: string; studyMode: string;
    intake: string; languageOfInstruction: string;
    tuitionMax: string; tuitionCurrency: string; fundingNeed: string;
  };
  careerPrefs: {
    targetRoles: string; industries: string; jobTypes: string; locations: string;
    salaryMin: string; salaryCurrency: string; relocation: string;
  };
  otherPrefs: { interests: string; regions: string; budget: string; budgetCurrency: string; notes: string };
  notifications: { deadlineAlerts: boolean; savedSearchAlerts: boolean; productUpdates: boolean };
  updatedAt: string;
}

export interface LocalAccount {
  id: string;
  email: string;
  passwordSalt: string;
  passwordHash: string; // salted SHA-256 hex (preview only; Argon2id with backend)
  accountStatus: "pending_verification" | "active";
  emailVerifiedAt: string | null;
  consents: { terms: boolean; marketing: boolean; policyVersion: string; capturedAt: string };
  profile: UserProfile;
  onboarding: { currentStep: number; completedSteps: number[]; status: "in_progress" | "completed" | "skipped"; updatedAt: string };
  createdAt: string; lastLoginAt: string | null;
}

const ACCOUNT_KEY = "gv-account-v1";
const SESSION_KEY = "gv-session-v1";
export const ACCOUNT_EVENT = "gv-account-changed";

export function emptyProfile(currency = "PKR"): UserProfile {
  return {
    firstName: "", middleName: "", lastName: "", displayName: "", dateOfBirth: "",
    nationality: "", residenceCountry: "", residenceCity: "",
    preferredLanguage: "English", timezone: "",
    goals: [], education: [], experience: [],
    experienceLevel: "", employmentStatus: "", yearsExperience: "",
    skills: [], languages: [],
    studyPrefs: { destinations: [], levels: [], subjects: "", studyMode: "", intake: "",
      languageOfInstruction: "", tuitionMax: "", tuitionCurrency: currency, fundingNeed: "" },
    careerPrefs: { targetRoles: "", industries: "", jobTypes: "", locations: "",
      salaryMin: "", salaryCurrency: currency, relocation: "" },
    otherPrefs: { interests: "", regions: "", budget: "", budgetCurrency: currency, notes: "" },
    notifications: { deadlineAlerts: true, savedSearchAlerts: false, productUpdates: false },
    updatedAt: new Date().toISOString(),
  };
}

export function readAccount(): LocalAccount | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    return raw ? (JSON.parse(raw) as LocalAccount) : null;
  } catch { return null; }
}
export function writeAccount(account: LocalAccount) {
  account.profile.updatedAt = new Date().toISOString();
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  window.dispatchEvent(new Event(ACCOUNT_EVENT));
}
export function deleteAccount() {
  localStorage.removeItem(ACCOUNT_KEY);
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(ACCOUNT_EVENT));
}
export function readSession(): boolean {
  try { return localStorage.getItem(SESSION_KEY) === "1"; } catch { return false; }
}
export function setSession(on: boolean) {
  if (on) localStorage.setItem(SESSION_KEY, "1");
  else localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(ACCOUNT_EVENT));
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function hashPassword(password: string, salt?: string) {
  const s = salt ?? [...crypto.getRandomValues(new Uint8Array(16))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
  return { salt: s, hash: await sha256Hex(`${s}:${password}`) };
}
export async function verifyPassword(account: LocalAccount, password: string) {
  const { hash } = await hashPassword(password, account.passwordSalt);
  return hash === account.passwordHash;
}

export function profileCompleteness(p: UserProfile): number {
  const checks = [
    p.goals.length > 0, !!p.firstName, !!p.lastName, !!p.nationality, !!p.residenceCountry,
    p.education.length > 0, p.experience.length > 0 || !!p.experienceLevel,
    p.skills.length > 0, p.languages.length > 0,
    p.studyPrefs.destinations.length > 0 || !!p.careerPrefs.targetRoles || !!p.otherPrefs.interests,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

/** Validation catalogue — Module 02 section 11 (exact copy). */
export const MSG = {
  invalidEmail: "Enter a valid email address.",
  weakPassword: "Choose a stronger password that meets the displayed requirements.",
  passwordMismatch: "Passwords do not match.",
  required: "Complete this field to continue.",
  expiredVerification: "This verification link has expired. Request a new one.",
  usedVerification: "This link has already been used. Sign in or request a new link.",
  expiredReset: "This password reset link has expired. Request another link.",
  invalidDateRange: "End date must be on or after the start date.",
  network: "We couldn't save your changes. Check your connection and try again.",
  sessionExpired: "Your session has expired. Sign in again to continue.",
  rateLimited: "Too many attempts. Wait a while before trying again.",
  loginFailed: "We couldn't sign you in with those details. Check them and try again.",
};

export function passwordStrength(pw: string): { score: number; label: string; ok: boolean } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const label = ["Very weak", "Weak", "Fair", "Good", "Strong", "Excellent"][score];
  return { score, label, ok: pw.length >= 8 && score >= 3 };
}
export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

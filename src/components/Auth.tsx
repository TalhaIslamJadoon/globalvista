"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  MSG, emptyProfile, hashPassword, isValidEmail, passwordStrength,
  readAccount, setSession, uid, verifyPassword, writeAccount,
} from "@/lib/account";
import { useCurrency } from "./Currency";
import { Logo } from "./Header";

export function PreviewNotice() {
  return (
    <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900" role="note">
      <strong>Preview:</strong> your account is stored on this device only until GlobalVista accounts
      launch. Nothing is sent to a server yet, and email verification activates at account launch.
    </p>
  );
}

function Shell({ title, subtitle, children, footer }: {
  title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode;
}) {
  return (
    <div className="gv-container py-10">
      <div className="mx-auto max-w-[480px]">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="text-sm font-medium text-muted hover:text-global-blue">← Back to homepage</Link>
        </div>
        <div className="card mt-6 p-6 sm:p-8">
          <h1 className="t-h3 text-navy-950">{title}</h1>
          <p className="mt-2 text-slate-600">{subtitle}</p>
          <div className="mt-5"><PreviewNotice /></div>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-4 text-center text-sm text-muted">{footer}</p>
      </div>
    </div>
  );
}

function Field({ id, label, error, children }: {
  id: string; label: string; error?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-medium text-error">⚠ {error}</p>}
    </div>
  );
}

function PasswordField({ id, label, value, onChange, error, autoComplete }: {
  id: string; label: string; value: string; onChange: (v: string) => void;
  error?: string; autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <Field id={id} label={label} error={error}>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} value={value} autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined} className="input pr-20" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-1 top-1/2 min-h-[44px] -translate-y-1/2 rounded-lg px-3 text-sm font-semibold text-global-blue">
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </Field>
  );
}

function Strength({ pw }: { pw: string }) {
  const s = passwordStrength(pw);
  return (
    <div aria-live="polite">
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < s.score ? (s.score <= 2 ? "bg-error" : s.score === 3 ? "bg-warning" : "bg-success") : "bg-surface"}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-muted">
        Password strength: <strong className="text-ink">{pw ? s.label : "—"}</strong> ·
        Use at least 8 characters with upper/lowercase letters and a number.
      </p>
    </div>
  );
}

const nextDest = (params: URLSearchParams, fallback: string) => {
  const next = params.get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
};

export function RegisterForm() {
  const router = useRouter(); const params = useSearchParams();
  const { currency } = useCurrency();
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [pw2, setPw2] = useState("");
  const [terms, setTerms] = useState(false); const [marketing, setMarketing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email = MSG.required;
    else if (!isValidEmail(email)) errs.email = MSG.invalidEmail;
    if (!pw) errs.pw = MSG.required;
    else if (!passwordStrength(pw).ok) errs.pw = MSG.weakPassword;
    if (!pw2) errs.pw2 = MSG.required;
    else if (pw !== pw2) errs.pw2 = MSG.passwordMismatch;
    if (!terms) errs.terms = MSG.required;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const existing = readAccount();
      if (existing && existing.email === email.trim().toLowerCase()) {
        setErrors({ email: "An account with this email already exists on this device. Log in instead." });
        return;
      }
      const { salt, hash } = await hashPassword(pw);
      writeAccount({
        id: uid(), email: email.trim().toLowerCase(), passwordSalt: salt, passwordHash: hash,
        accountStatus: "pending_verification", emailVerifiedAt: null,
        consents: { terms: true, marketing, policyVersion: "preview-1.0", capturedAt: new Date().toISOString() },
        profile: emptyProfile(currency),
        onboarding: { currentStep: 1, completedSteps: [], status: "in_progress", updatedAt: new Date().toISOString() },
        createdAt: new Date().toISOString(), lastLoginAt: new Date().toISOString(),
      });
      setSession(true);
      router.push(`/verify-email?next=${encodeURIComponent(nextDest(params, "/onboarding"))}`);
    } catch {
      setErrors({ form: MSG.network });
    } finally { setBusy(false); }
  }

  return (
    <Shell title="Create your free account"
      subtitle="Save opportunities, build your profile and discover options that match your goals."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-global-blue hover:underline">Log in</Link></>}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="reg-email" label="Email address" error={errors.email}>
          <input id="reg-email" type="email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "reg-email-error" : undefined} className="input" placeholder="you@example.com" />
        </Field>
        <PasswordField id="reg-pw" label="Password" value={pw} onChange={setPw} error={errors.pw} autoComplete="new-password" />
        <Strength pw={pw} />
        <PasswordField id="reg-pw2" label="Confirm password" value={pw2} onChange={setPw2} error={errors.pw2} autoComplete="new-password" />
        <div>
          <label className="flex min-h-[44px] items-start gap-3 text-sm text-slate-700">
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)}
              aria-invalid={!!errors.terms} aria-describedby={errors.terms ? "terms-error" : undefined}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#155EEF]" />
            <span>I agree to the <Link href="/about#terms" className="font-medium text-global-blue underline">Terms of Service</Link> and{" "}
              <Link href="/about#privacy" className="font-medium text-global-blue underline">Privacy Policy</Link>. (Required)</span>
          </label>
          {errors.terms && <p id="terms-error" role="alert" className="text-sm font-medium text-error">⚠ {errors.terms}</p>}
          <label className="flex min-h-[44px] items-start gap-3 text-sm text-slate-700">
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#155EEF]" />
            <span>Email me product updates and opportunity news. (Optional)</span>
          </label>
        </div>
        {errors.form && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-error">⚠ {errors.form}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Creating account…" : "Create Account"}</button>
      </form>
    </Shell>
  );
}

export function LoginForm() {
  const router = useRouter(); const params = useSearchParams();
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email = MSG.required;
    else if (!isValidEmail(email)) errs.email = MSG.invalidEmail;
    if (!pw) errs.pw = MSG.required;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const account = readAccount();
    const ok = account && account.email === email.trim().toLowerCase() && (await verifyPassword(account, pw));
    setBusy(false);
    if (!ok) { setErrors({ form: MSG.loginFailed }); return; }
    account.lastLoginAt = new Date().toISOString();
    writeAccount(account);
    setSession(true);
    if (!remember) sessionStorage.setItem("gv-session-ephemeral", "1");
    router.push(nextDest(params, "/dashboard"));
  }

  return (
    <Shell title="Welcome back" subtitle="Log in to your GlobalVista account."
      footer={<>New to GlobalVista? <Link href="/register" className="font-semibold text-global-blue hover:underline">Create account</Link></>}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="login-email" label="Email address" error={errors.email}>
          <input id="login-email" type="email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-error" : undefined} className="input" placeholder="you@example.com" />
        </Field>
        <PasswordField id="login-pw" label="Password" value={pw} onChange={setPw} error={errors.pw} autoComplete="current-password" />
        <div className="flex items-center justify-between">
          <label className="flex min-h-[44px] items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 accent-[#155EEF]" />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-sm font-semibold text-global-blue hover:underline">Forgot password?</Link>
        </div>
        {errors.form && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-error">⚠ {errors.form}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Signing in…" : "Log in"}</button>
        <p className="text-xs text-muted">Multi-factor authentication (AUTH-006) arrives with the accounts launch — it is not fake-enabled in preview.</p>
      </form>
    </Shell>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) { setError(MSG.required); return; }
    if (!isValidEmail(email)) { setError(MSG.invalidEmail); return; }
    setError(""); setSent(true); // neutral confirmation — no account enumeration
  }
  return (
    <Shell title="Forgot your password?"
      subtitle="Enter your email and we will explain the next step."
      footer={<>Remembered it? <Link href="/login" className="font-semibold text-global-blue hover:underline">Log in</Link></>}>
      {sent ? (
        <div className="space-y-4">
          <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900">
            ✓ If an account exists for that email, password-reset instructions will be sent when GlobalVista
            accounts launch. In this on-device preview no email is sent — if this is your device, you can
            set a new password directly below.
          </p>
          <Link href="/reset-password" className="btn-primary w-full">Set a new password (preview)</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field id="forgot-email" label="Email address" error={error}>
            <input id="forgot-email" type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error}
              aria-describedby={error ? "forgot-email-error" : undefined} className="input" placeholder="you@example.com" />
          </Field>
          <button type="submit" className="btn-primary w-full">Send Reset Link</button>
        </form>
      )}
    </Shell>
  );
}

export function ResetForm() {
  const router = useRouter();
  const [pw, setPw] = useState(""); const [pw2, setPw2] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({}); const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pw) errs.pw = MSG.required;
    else if (!passwordStrength(pw).ok) errs.pw = MSG.weakPassword;
    if (!pw2) errs.pw2 = MSG.required;
    else if (pw !== pw2) errs.pw2 = MSG.passwordMismatch;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const account = readAccount();
    if (!account) { setErrors({ form: "No preview account exists on this device yet. Create an account first." }); return; }
    const { salt, hash } = await hashPassword(pw);
    account.passwordSalt = salt; account.passwordHash = hash;
    writeAccount(account); setSession(false);
    setDone(true);
  }
  return (
    <Shell title="Reset your password" subtitle="Choose a new password for your account."
      footer={<Link href="/login" className="font-semibold text-global-blue hover:underline">Back to login</Link>}>
      {done ? (
        <div className="space-y-4">
          <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
            ✓ Your password has been updated and this device has been signed out. At accounts launch,
            reset links will be single-use and time-limited, and other sessions will be invalidated.
          </p>
          <button type="button" onClick={() => router.push("/login")} className="btn-primary w-full">Log in</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <PasswordField id="reset-pw" label="New password" value={pw} onChange={setPw} error={errors.pw} autoComplete="new-password" />
          <Strength pw={pw} />
          <PasswordField id="reset-pw2" label="Confirm new password" value={pw2} onChange={setPw2} error={errors.pw2} autoComplete="new-password" />
          {errors.form && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-error">⚠ {errors.form}</p>}
          <button type="submit" className="btn-primary w-full">Set New Password</button>
        </form>
      )}
    </Shell>
  );
}

export function VerifyEmail() {
  const params = useSearchParams();
  const account = typeof window !== "undefined" ? readAccount() : null;
  const next = nextDest(params, "/onboarding");
  return (
    <Shell title="Verify your email address"
      subtitle="One honest note about this preview step."
      footer={<Link href="/login" className="font-semibold text-global-blue hover:underline">Log in</Link>}>
      <div className="space-y-4">
        <p role="status" className="rounded-xl bg-sky-50 p-4 text-sm leading-relaxed text-sky-950">
          ℹ️ <strong>Status: waiting (preview).</strong> No verification email has been sent — email
          verification activates when GlobalVista accounts launch, with single-use, time-limited links.
          {account && <> Your preview account email is <strong>{account.email}</strong>.</>}
        </p>
        <Link href={next} className="btn-primary w-full">Continue to onboarding (preview)</Link>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span className="text-muted" title="Activates at accounts launch">Resend verification email — at launch</span>
          <Link href="/register" className="font-semibold text-global-blue hover:underline">Change email address</Link>
        </div>
      </div>
    </Shell>
  );
}

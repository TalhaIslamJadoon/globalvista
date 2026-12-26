import Link from "next/link";
import type { Country, Scholarship } from "@/lib/types";
import { lifecycleState, LIFECYCLE_LABEL, WHATSAPP } from "@/lib/types";
import { SaveButton } from "./SaveButton";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li><Link href="/" className="hover:text-global-blue hover:underline">Home</Link></li>
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1">
            <span aria-hidden>/</span>
            {it.href ? <Link href={it.href} className="hover:text-global-blue hover:underline">{it.label}</Link>
              : <span aria-current="page" className="font-medium text-ink">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Badge variants — Module 01 Part B.5 */
export type BadgeVariant = "verified" | "pending" | "expired" | "new" | "draft" | "open" | "info";
const BADGE_STYLES: Record<BadgeVariant, string> = {
  verified: "bg-emerald-50 text-success ring-emerald-200",
  open: "bg-emerald-50 text-success ring-emerald-200",
  pending: "bg-amber-50 text-warning ring-amber-200",
  expired: "bg-red-50 text-error ring-red-200",
  new: "bg-blue-50 text-global-blue ring-blue-200",
  draft: "bg-surface text-muted ring-line",
  info: "bg-sky-50 text-info ring-sky-200",
};
export function Badge({ variant, children }: { variant: BadgeVariant; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${BADGE_STYLES[variant]}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ s }: { s: Scholarship }) {
  const state = lifecycleState(s);
  const variant: BadgeVariant = state === "open" ? "open" : state === "closing-soon" || state === "urgent" ? "pending"
    : state === "closed" || state === "archived" ? "expired" : "info";
  return <Badge variant={variant}>{LIFECYCLE_LABEL[state]}</Badge>;
}

export function DeadlineBadge({ deadline }: { deadline: string }) {
  const days = Math.ceil((new Date(deadline + "T23:59:59").getTime() - Date.now()) / 86400000);
  if (days < 0) return <Badge variant="expired">Deadline {deadline} · passed</Badge>;
  const variant: BadgeVariant = days <= 7 ? "expired" : days <= 30 ? "pending" : "open";
  const label = days === 0 ? "closes today" : days === 1 ? "1 day left" : `${days} days left`;
  return <Badge variant={variant}>Deadline {deadline} · {label}</Badge>;
}

export function VerifiedLine({ sourceUrl, sourceLabel, lastVerified }: { sourceUrl: string; sourceLabel: string; lastVerified: string }) {
  return (
    <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
      <Badge variant="verified">✓ Verified</Badge>
      <span>Source:{" "}
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-global-blue underline underline-offset-2 hover:brightness-110">
          {sourceLabel} ↗
        </a>{" "}· Last verified {lastVerified}
      </span>
    </p>
  );
}

export function ScholarshipCard({ s, dark = false }: { s: Scholarship; dark?: boolean }) {
  return (
    <article className={`flex flex-col p-5 ${dark ? "rounded-xl border border-white/15 bg-white/[0.06] text-white" : "card"}`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`text-xs font-bold uppercase tracking-wide ${dark ? "text-sky-accent" : "text-global-blue"}`}>{s.fundingType}</span>
        <StatusBadge s={s} />
      </div>
      <h3 className={`t-h5 mt-2 leading-snug ${dark ? "text-white" : "text-navy-950"}`}>
        <Link href={`/scholarships/${s.slug}`} className="hover:underline">{s.name}</Link>
      </h3>
      <p className={`mt-1 text-sm ${dark ? "text-slate-300" : "text-muted"}`}>Provider: {s.provider}</p>
      <p className={`text-sm ${dark ? "text-slate-300" : "text-muted"}`}>{s.destination} · {s.levels.join(", ")}</p>
      <p className={`mt-2 line-clamp-3 text-sm ${dark ? "text-slate-200" : "text-slate-600"}`}>{s.coverage.note}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant={s.fullyFunded ? "verified" : "info"}>{s.fullyFunded ? "Fully funded" : "Partial / contribution"}</Badge>
        {s.deadline && <DeadlineBadge deadline={s.deadline} />}
      </div>
      <div className="mt-auto flex items-center justify-between pt-4">
        <Link href={`/scholarships/${s.slug}`} className={`text-sm font-semibold hover:underline ${dark ? "text-sky-accent" : "text-global-blue"}`}>View details →</Link>
        {!dark && <SaveButton kind="scholarship" slug={s.slug} title={s.name} href={`/scholarships/${s.slug}`} />}
      </div>
      <p className={`mt-2 text-xs ${dark ? "text-slate-400" : "text-muted"}`}>
        Official source:{" "}
        <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.sourceLabel} ↗</a>
        {" "}· Verified {s.lastVerified}
      </p>
    </article>
  );
}

export function CountryCard({ ctry, universityCount, scholarshipCount }: {
  ctry: Country; universityCount?: number; scholarshipCount?: number;
}) {
  return (
    <article className="card flex flex-col p-5">
      <div className="flex items-start justify-between">
        <span className="text-4xl" aria-hidden>{ctry.flag}</span>
        <Badge variant="info">{ctry.region}</Badge>
      </div>
      <h3 className="t-h5 mt-2 text-navy-950">
        <Link href={`/countries/${ctry.slug}`} className="hover:underline">{ctry.name}</Link>
      </h3>
      <p className="text-sm text-muted">{ctry.capital} · {ctry.currency}</p>
      <p className="mt-2 line-clamp-3 text-sm text-slate-600">{ctry.educationOverview}</p>
      {(universityCount !== undefined || scholarshipCount !== undefined) && (
        <p className="mt-3 text-xs font-medium text-muted">
          {universityCount ?? 0} universit{(universityCount ?? 0) === 1 ? "y" : "ies"} · {scholarshipCount ?? 0} scholarship{(scholarshipCount ?? 0) === 1 ? "" : "s"} listed
        </p>
      )}
      <Link href={`/countries/${ctry.slug}`} className="mt-auto pt-3 text-sm font-semibold text-global-blue hover:underline">
        Explore {ctry.name} →
      </Link>
    </article>
  );
}

export function WhatsAppCTA({ context }: { context?: string }) {
  const text = encodeURIComponent(
    `Assalam-o-Alaikum, I found GlobalVista${context ? ` (${context})` : ""} and want guidance about studying/working abroad.`
  );
  return (
    <section className="rounded-2xl bg-navy-950 p-6 text-white sm:p-8">
      <h2 className="t-h3">Want personal application guidance?</h2>
      <p className="mt-2 max-w-2xl text-slate-200">
        All information on GlobalVista is free. If you want hands-on help preparing your applications,
        our study service is a fixed <strong className="text-gold-500">Rs 25,000 per student</strong> —
        stated upfront, no hidden charges. Official third-party fees (tests, visa, tuition) remain yours,
        and no one can guarantee admission, a scholarship or a visa.
      </p>
      <a href={`${WHATSAPP}?text=${text}`} target="_blank" rel="noopener noreferrer"
        className="mt-5 inline-block rounded-lg bg-success px-6 py-3 font-semibold text-white transition hover:brightness-110">
        Chat on WhatsApp · +92 309 9201051
      </a>
    </section>
  );
}

export function PageHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="mb-8">
      <h1 className="t-h1 text-navy-950">{title}</h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-600">{intro}</p>
    </div>
  );
}

export function EmptyState({ title, body, actionHref, actionLabel }: {
  title: string; body: string; actionHref?: string; actionLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
      <div className="text-4xl" aria-hidden>🧭</div>
      <h3 className="t-h5 mt-3 text-navy-950">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{body}</p>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="btn-primary mt-5">{actionLabel}</Link>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card animate-pulse p-5" aria-hidden>
      <div className="h-4 w-1/3 rounded bg-surface" />
      <div className="mt-3 h-6 w-4/5 rounded bg-surface" />
      <div className="mt-2 h-4 w-full rounded bg-surface" />
      <div className="mt-2 h-4 w-2/3 rounded bg-surface" />
    </div>
  );
}

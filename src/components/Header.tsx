"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageToggle, useLang } from "./Language";
import { CurrencySelector } from "./Currency";
import { ACCOUNT_EVENT, readAccount, readSession, setSession } from "@/lib/account";

/** GlobalVista logo — globe + connection motif (Module 01 Part A.1).
 *  Horizontal wordmark, icon-only (favicon/mobile) and monochrome variants. */
export function LogoMark({ size = 36, mono = false }: { size?: number; mono?: boolean }) {
  const stroke = mono ? "currentColor" : "#155EEF";
  const accent = mono ? "currentColor" : "#D9A441";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="shrink-0">
      <circle cx="24" cy="24" r="19" fill="none" stroke={stroke} strokeWidth="3" />
      <ellipse cx="24" cy="24" rx="8.5" ry="19" fill="none" stroke={stroke} strokeWidth="1.8" />
      <path d="M6 17.5h36M6 30.5h36" stroke={stroke} strokeWidth="1.8" />
      <path d="M14 34 Q24 19 34 14" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="3.5 3" strokeLinecap="round" />
      <circle cx="34" cy="14" r="3.2" fill={accent} />
      <circle cx="14" cy="34" r="2.6" fill={accent} />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="GlobalVista — home">
      <LogoMark />
      <span className="leading-none">
        <span className={`block text-[20px] font-bold tracking-tight ${dark ? "text-white" : "text-navy-950"}`}>
          Global<span className="text-global-blue">Vista</span>
        </span>
        <span className={`mt-0.5 hidden text-[9px] font-semibold uppercase tracking-[0.14em] sm:block ${dark ? "text-slate-300" : "text-muted"}`}>
          Your Gateway to Global Opportunities
        </span>
      </span>
    </Link>
  );
}

const EXPLORE_GROUPS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Education", links: [
    { label: "Universities", href: "/universities" }, { label: "Colleges", href: "/universities" },
    { label: "Courses", href: "/courses" } ] },
  { title: "Scholarships", links: [
    { label: "All scholarships", href: "/scholarships" },
    { label: "Government", href: "/scholarships?funding=Government" },
    { label: "University", href: "/scholarships?funding=University" } ] },
  { title: "Careers", links: [
    { label: "International jobs", href: "/jobs" }, { label: "Employers", href: "/jobs/employers" },
    { label: "CV builder", href: "/workspace/cv" } ] },
  { title: "Immigration", links: [
    { label: "Visas", href: "/visas" }, { label: "Visa assessment", href: "/visas/assessment" },
    { label: "Relocation checklist", href: "/visas/relocation" } ] },
  { title: "International services", links: [
    { label: "Travel & living", href: "/travel" }, { label: "Hajj & Umrah", href: "/hajj-umrah" },
    { label: "Business", href: "/business" } ] },
  { title: "Other opportunities", links: [
    { label: "Volunteering & fellowships", href: "/volunteering" },
    { label: "AI Assistant", href: "/assistant" }, { label: "Community", href: "/community" },
    { label: "Document vault", href: "/vault" }, { label: "Applications", href: "/workspace" } ] },
];

const MORE_LINKS = [
  { label: "Visas", href: "/visas" }, { label: "Travel & living", href: "/travel" },
  { label: "Hajj & Umrah", href: "/hajj-umrah" }, { label: "Business", href: "/business" },
  { label: "Volunteering & fellowships", href: "/volunteering" },
  { label: "AI Assistant", href: "/assistant" }, { label: "Community", href: "/community" },
  { label: "Guides", href: "/guides" }, { label: "Saved", href: "/saved" },
];

const navLink = "whitespace-nowrap rounded-lg px-2.5 py-2 text-[15px] font-medium text-ink transition hover:bg-surface hover:text-global-blue";

export function Header() {
  const { t, dir } = useLang();
  const [announce, setAnnounce] = useState(true);
  const [mega, setMega] = useState(false);
  const [more, setMore] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>("Education");
  const [userName, setUserName] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => {
      const acc = readSession() ? readAccount() : null;
      setUserName(acc ? (acc.profile.displayName || acc.profile.firstName || acc.email.split("@")[0]) : null);
    };
    sync();
    window.addEventListener(ACCOUNT_EVENT, sync);
    return () => window.removeEventListener(ACCOUNT_EVENT, sync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  return (
    <>
      {/* 01 Announcement bar */}
      {announce && (
        <div className="relative flex min-h-9 items-center justify-center gap-3 bg-navy-950 px-8 py-1.5 text-center text-xs text-white">
          <p>Discover global opportunities. Start your journey for free.{" "}
            <Link href="/#search" className="font-semibold text-sky-accent underline underline-offset-2">Explore opportunities</Link>
          </p>
          <button type="button" aria-label="Dismiss announcement" onClick={() => setAnnounce(false)}
            className="absolute right-3 rounded p-1 text-slate-300 hover:text-white">✕</button>
        </div>
      )}

      {/* 02 Main navigation — 76px white sticky */}
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="gv-container flex h-[76px] items-center justify-between gap-3">
          <Logo />
          <nav aria-label="Main" dir={dir} className="hidden items-center gap-0.5 lg:flex">
            <div className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
              <button type="button" aria-expanded={mega} aria-haspopup="true" onClick={() => setMega(!mega)} className={navLink}>
                {t('explore')} ▾
              </button>
              {mega && (
                <div className="absolute left-1/2 top-full z-50 w-[720px] -translate-x-1/3 pt-2">
                  <div className="grid grid-cols-3 gap-6 rounded-2xl border border-line bg-white p-6 shadow-dropdown">
                    {EXPLORE_GROUPS.map((g) => (
                      <div key={g.title}>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted">{g.title}</h3>
                        <ul className="mt-2 space-y-1.5">
                          {g.links.map((l) => (
                            <li key={l.label}><Link href={l.href} onClick={() => setMega(false)} className="text-[15px] font-medium text-ink hover:text-global-blue">{l.label}</Link></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link href="/countries" className={navLink}>{t('countries')}</Link>
            <Link href="/universities" className={navLink}>{t('study')}</Link>
            <Link href="/scholarships" className={navLink}>{t('scholarships')}</Link>
            <Link href="/jobs" className={navLink}>{t('jobs')}</Link>
            <div className="relative" onMouseEnter={() => setMore(true)} onMouseLeave={() => setMore(false)}>
              <button type="button" aria-expanded={more} aria-haspopup="true" onClick={() => setMore(!more)} className={navLink}>{t('more')} ▾</button>
              {more && (
                <div className="absolute right-0 top-full z-50 w-56 pt-2">
                  <ul className="rounded-2xl border border-line bg-white p-2 shadow-dropdown">
                    {MORE_LINKS.map((l) => (
                      <li key={l.label}><Link href={l.href} onClick={() => setMore(false)} className="block rounded-lg px-3 py-2 text-[15px] font-medium text-ink hover:bg-surface hover:text-global-blue">{l.label}</Link></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <LanguageToggle />
            <CurrencySelector />
            {userName ? (
              <>
                <Link href="/dashboard" className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-[15px] font-semibold text-ink hover:text-global-blue">
                  <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-950 text-sm font-bold text-white">{userName.slice(0,1).toUpperCase()}</span>
                  {userName}
                </Link>
                <Link href="/matches" className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-ink hover:text-global-blue">My Matches</Link>
                <button type="button" onClick={() => setSession(false)}
                  className="min-h-[44px] rounded-lg px-3 py-2.5 text-[15px] font-semibold text-muted hover:text-error">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="whitespace-nowrap rounded-lg px-3 py-2.5 text-[15px] font-semibold text-ink hover:text-global-blue">{t('login')}</Link>
                <Link href="/register" className="whitespace-nowrap rounded-lg bg-global-blue px-4 py-2.5 text-[15px] font-semibold text-white transition hover:brightness-110">{t('join')}</Link>
              </>
            )}
          </div>
          <button type="button" className="rounded-lg border border-line px-3.5 py-2 text-sm font-semibold text-ink lg:hidden"
            aria-expanded={drawer} aria-label="Open menu" onClick={() => setDrawer(true)}>☰ Menu</button>
        </div>
      </header>

      {/* Mobile full-height drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-[76px] items-center justify-between border-b border-line px-5">
            <Logo />
            <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)}
              className="rounded-lg border border-line px-3.5 py-2 text-sm font-semibold">✕ Close</button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-4">
            {EXPLORE_GROUPS.map((g) => (
              <div key={g.title} className="border-b border-line">
                <button type="button" aria-expanded={openGroup === g.title}
                  onClick={() => setOpenGroup(openGroup === g.title ? null : g.title)}
                  className="flex w-full items-center justify-between py-3.5 text-left font-semibold text-ink">
                  {g.title}<span aria-hidden>{openGroup === g.title ? "−" : "+"}</span>
                </button>
                {openGroup === g.title && (
                  <ul className="pb-3 pl-2">
                    {g.links.map((l) => (
                      <li key={l.label}><Link href={l.href} onClick={() => setDrawer(false)} className="block py-2 text-[15px] text-slate-700">{l.label}</Link></li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {[["Countries", "/countries"], ["Study", "/universities"], ["Scholarships", "/scholarships"],
              ["Jobs", "/jobs"], ["Visas", "/visas"], ["Guides", "/guides"], ["Saved", "/saved"], ["Match Me", "/match"]].map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setDrawer(false)}
                className="block border-b border-line py-3.5 font-semibold text-ink">{label}</Link>
            ))}
          </nav>
          <div className="space-y-2 border-t border-line p-5">
            {userName ? (
              <>
                <Link href="/dashboard" onClick={() => setDrawer(false)} className="btn-primary w-full">Dashboard ({userName})</Link>
                <Link href="/matches" onClick={() => setDrawer(false)} className="btn-secondary w-full">My Matches</Link>
                <Link href="/saved" onClick={() => setDrawer(false)} className="btn-secondary w-full">Saved</Link>
                <button type="button" className="btn-secondary w-full"
                  onClick={() => { setSession(false); setDrawer(false); }}>Logout</button>
              </>
            ) : (
              <>
                <Link href="/register" onClick={() => setDrawer(false)} className="btn-primary w-full">Join for Free</Link>
                <Link href="/login" onClick={() => setDrawer(false)} className="btn-secondary w-full">Login</Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const FOOTER_COLS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Explore", links: [
    { label: "Countries", href: "/countries" }, { label: "Universities", href: "/universities" },
    { label: "Courses", href: "/courses" }, { label: "Scholarships", href: "/scholarships" },
    { label: "Search", href: "/search" } ] },
  { title: "Opportunities", links: [
    { label: "Jobs", href: "/jobs" }, { label: "Visas", href: "/visas" },
    { label: "Travel & living", href: "/travel" }, { label: "Hajj & Umrah", href: "/hajj-umrah" },
    { label: "Business", href: "/business" }, { label: "Volunteering & fellowships", href: "/volunteering" },
    { label: "AI Assistant", href: "/assistant" }, { label: "Community", href: "/community" },
    { label: "Organizations", href: "/organizations" }, { label: "Document vault", href: "/vault" },
    { label: "Applications workspace", href: "/workspace" }, { label: "New admissions", href: "/admissions/new" },
    { label: "New scholarships", href: "/scholarships/new" } ] },
  { title: "GlobalVista", links: [
    { label: "About", href: "/about" }, { label: "How it works", href: "/about#how" },
    { label: "Match Me", href: "/match" }, { label: "Guides", href: "/guides" },
    { label: "How verification works", href: "/about/verification" },
    { label: "Partners", href: "/about#partners" } ] },
  { title: "Support", links: [
    { label: "Help centre & FAQs", href: "/help" }, { label: "Stay safe (scam protection)", href: "/stay-safe" },
    { label: "Weekly deadline digest", href: "/digest" }, { label: "Book free guidance call", href: "/book-guidance" }, { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" }, { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" }, { label: "Disclaimer", href: "/disclaimer" },
    { label: "Accessibility", href: "/accessibility" }, { label: "Sitemap", href: "/sitemap.xml" } ] },
];

export function Footer() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <footer className="mt-20 bg-navy-950 text-slate-300">
      <div className="gv-container grid gap-10 py-14 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Explore the world. Discover your opportunities. Prepare your future — free public
            information with official sources and last-verified dates. We never guarantee admission,
            employment or visa approval.
          </p>
          <a href="https://wa.me/923099201051" target="_blank" rel="noopener noreferrer"
            className="mt-5 inline-block rounded-lg bg-success px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110">
            WhatsApp +92 309 9201051
          </a>
        </div>
        {/* Desktop columns */}
        {FOOTER_COLS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="hidden lg:block">
            <h3 className="font-bold text-white">{col.title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}><Link href={l.href} className="hover:text-sky-accent hover:underline">{l.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        {/* Mobile accordion */}
        <div className="lg:hidden">
          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="border-b border-white/10">
              <button type="button" aria-expanded={open === col.title}
                onClick={() => setOpen(open === col.title ? null : col.title)}
                className="flex w-full items-center justify-between py-3.5 text-left font-bold text-white">
                {col.title}<span aria-hidden>{open === col.title ? "−" : "+"}</span>
              </button>
              {open === col.title && (
                <ul className="space-y-2 pb-4 text-sm">
                  {col.links.map((l) => (
                    <li key={l.label}><Link href={l.href} className="hover:text-sky-accent">{l.label}</Link></li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="gv-container flex flex-col gap-3 py-5 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} GlobalVista. Official third-party fees remain the user&apos;s responsibility.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span aria-label="Social links (coming soon)" className="flex gap-3">
              {["Facebook", "Instagram", "YouTube", "LinkedIn"].map((s) => (
                <span key={s} title={`${s} — coming soon`} className="cursor-default hover:text-slate-200">{s}</span>
              ))}
            </span>
            <LanguageToggle />
            <CurrencySelector dark />
            <Link href="/accessibility" className="hover:text-slate-200 hover:underline">Accessibility</Link>
          </div>
          <p>Developed by <span className="font-semibold text-gold-500">Future AI Technologies</span></p>
        </div>
      </div>
    </footer>
  );
}

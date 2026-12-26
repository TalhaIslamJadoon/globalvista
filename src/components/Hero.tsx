"use client";
import Link from "next/link";
import { useLang } from "./Language";
import { LogoMark } from "./Header";

/** Homepage section 03 — Hero (Module 01 Part C). */
export function Hero() {
  const { t, dir } = useLang();
  const rtl = dir === "rtl";
  return (
    <section className="bg-[#EFF6FF]">
      <div className="gv-container grid min-h-[440px] items-center gap-10 py-14 lg:grid-cols-[58%_42%]">
        <div dir={rtl ? "rtl" : "ltr"} className={rtl ? "text-right" : ""}>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-global-blue">{t("eyebrow")}</p>
          <h1 className="t-display mt-3 text-navy-950">{t("heroTitle")}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">{t("heroText")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/#search" className="btn-primary">{t("exploreOpps")}</Link>
            <Link href="/join" className="btn-secondary">{t("createAccount")}</Link>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-600">
            <span className="text-success" aria-hidden>✓</span> {t("trust")}
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-[440px]" aria-hidden>
          <div className="flex justify-center opacity-90">
            <LogoMark size={300} />
          </div>
          <Link href="/universities" tabIndex={-1}
            className="absolute -left-2 top-6 rounded-xl border border-line bg-white px-4 py-3 shadow-hover sm:left-0">
            <span className="block text-xs font-bold uppercase tracking-wide text-muted">🎓 Universities</span>
            <span className="text-sm font-semibold text-navy-950">Verified institutions</span>
          </Link>
          <Link href="/scholarships" tabIndex={-1}
            className="absolute -right-2 top-1/3 rounded-xl border border-line bg-white px-4 py-3 shadow-hover sm:right-0">
            <span className="block text-xs font-bold uppercase tracking-wide text-muted">🏆 Scholarships</span>
            <span className="text-sm font-semibold text-navy-950">Fully funded routes</span>
          </Link>
          <Link href="/jobs" tabIndex={-1}
            className="absolute bottom-2 left-6 rounded-xl border border-line bg-white px-4 py-3 shadow-hover">
            <span className="block text-xs font-bold uppercase tracking-wide text-muted">💼 Careers</span>
            <span className="text-sm font-semibold text-navy-950">Work abroad, honestly</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

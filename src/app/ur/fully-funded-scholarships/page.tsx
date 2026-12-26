import type { Metadata } from "next";
import Link from "next/link";
import { scholarships } from "@/lib/data/scholarships";
import { lifecycleState } from "@/lib/types";
export const metadata: Metadata = {
  title: "پاکستانی طلبہ کے لیے مکمل فنڈڈ اسکالرشپس",
  description: "پاکستانی طلبہ کے لیے مکمل فنڈڈ اسکالرشپس — Erasmus Mundus، Commonwealth، GKS، MEXT اور مزید، سرکاری لنکس اور تصدیق شدہ تاریخوں کے ساتھ۔",
  alternates: { canonical: "/ur/fully-funded-scholarships",
    languages: { ur: "/ur/fully-funded-scholarships", en: "/guides/fully-funded-scholarships-for-pakistanis" } },
};
export default function Page() {
  const list = scholarships.filter((s) => s.fullyFunded && lifecycleState(s) !== "closed");
  return (
    <div className="gv-container py-10" dir="rtl" lang="ur">
      <h1 className="t-h2 text-navy-950">پاکستانی طلبہ کے لیے مکمل فنڈڈ اسکالرشپس</h1>
      <p className="mt-3 max-w-3xl leading-loose text-slate-700">
        یہ وہ اسکالرشپس ہیں جن میں ٹیوشن، وظیفہ اور دیگر اخراجات سرکاری طور پر شامل ہیں۔
        ہر ریکارڈ کے ساتھ سرکاری ویب سائٹ کا لنک اور آخری تصدیق کی تاریخ موجود ہے۔
        کوئی بھی اسکالرشپ، داخلہ یا ویزا گارنٹی کے ساتھ نہیں ملتا — فیصلہ ہمیشہ سرکاری ادارہ کرتا ہے۔
        معلومات بالکل مفت ہیں؛ ذاتی رہنمائی چاہیں تو فیس پہلے سے واضح ہے: 25,000 روپے فی طالب علم۔
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {list.map((s) => (
          <article key={s.slug} className="card p-5">
            <h2 className="font-bold text-navy-950" dir="ltr" style={{ textAlign: "right" }}>
              <Link href={`/scholarships/${s.slug}`} className="hover:text-global-blue">{s.name}</Link>
            </h2>
            <p className="mt-1 text-sm text-slate-600">{s.destination} · {s.levels.join(", ")}</p>
            <p className="mt-2 text-sm text-slate-700">
              {s.deadline ? `آخری تاریخ: ${s.deadline}` : "آخری تاریخ پروگرام کے مطابق — سرکاری ویب سائٹ دیکھیں"}
            </p>
            <p className="mt-1 text-xs text-muted">ماخذ: {s.sourceLabel} · تصدیق: {s.lastVerified}</p>
          </article>
        ))}
      </div>
      <p className="mt-8 text-slate-700">
        انگریزی رہنما: <Link href="/guides/fully-funded-scholarships-for-pakistanis" className="font-semibold text-global-blue hover:underline">
        Fully Funded Scholarships for Pakistani Students</Link>
      </p>
    </div>
  );
}

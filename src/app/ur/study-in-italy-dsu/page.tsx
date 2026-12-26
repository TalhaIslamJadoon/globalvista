import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "اٹلی میں تعلیم — DSU اسکالرشپ مکمل رہنما",
  description: "اٹلی کی علاقائی DSU اسکالرشپ: ٹیوشن معافی، نقد گرانٹ، کھانا اور رہائش — اہلیت، دستاویزات اور سرکاری طریقہ کار۔",
  alternates: { canonical: "/ur/study-in-italy-dsu",
    languages: { ur: "/ur/study-in-italy-dsu", en: "/guides/study-in-italy-with-dsu" } },
};
export default function Page() {
  return (
    <div className="gv-container py-10" dir="rtl" lang="ur">
      <h1 className="t-h2 text-navy-950">اٹلی میں تعلیم — DSU اسکالرشپ</h1>
      <div className="mt-4 max-w-3xl space-y-4 leading-loose text-slate-700">
        <p>
          DSU اٹلی کی علاقائی، ضرورت پر مبنی اسکالرشپ ہے: ٹیوشن فیس معاف، سالانہ نقد گرانٹ،
          سستا یا مفت کھانا اور بعض اوقات رہائش بھی ملتی ہے۔ ہوائی ٹکٹ اور ویزا کے فنڈز اس میں
          شامل نہیں — ویزا کے لیے اپنے فنڈز دکھانا ضروری ہیں۔
        </p>
        <p>
          درخواست علاقائی ادارے (جیسے EDISU، ER.GO، DiSCo Lazio) کے ذریعے دی جاتی ہے اور
          آمدنی کے دستاویزات درکار ہوتے ہیں۔ ہر علاقے کی آخری تاریخ الگ ہوتی ہے، اس لیے
          سرکاری کال ضرور پڑھیں۔
        </p>
        <p>
          تفصیل اور سرکاری لنک: <Link href="/scholarships/italy-dsu" className="font-semibold text-global-blue hover:underline">
          Italy Regional DSU Scholarships</Link> · انگریزی رہنما:{" "}
          <Link href="/guides/study-in-italy-with-dsu" className="font-semibold text-global-blue hover:underline">
          Study in Italy with the DSU Scholarship</Link>
        </p>
        <p>
          مفت رہنمائی کے لیے WhatsApp: <a href="https://wa.me/923099201051" target="_blank" rel="noopener noreferrer"
            className="font-semibold text-global-blue hover:underline" dir="ltr">+92 309 9201051</a>
        </p>
      </div>
    </div>
  );
}

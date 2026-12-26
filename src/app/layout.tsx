import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
import { Header, Footer } from "@/components/Header";
import { LanguageProvider } from "@/components/Language";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { CurrencyProvider } from "@/components/Currency";
import { SITE_URL } from "@/lib/types";
import { ConsentAndOffline } from "@/components/Legal";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "GlobalVista — Your Gateway to Global Opportunities", template: "%s | GlobalVista" },
  description:
    "Find international universities, fully funded scholarships, jobs, visas and study-abroad guidance — free, with official sources and last-verified dates on every record.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", siteName: "GlobalVista",
    title: "GlobalVista — Your Gateway to Global Opportunities",
    description: "Explore the World. Discover Your Opportunities. Universities, scholarships, jobs and visas with official sources.",
  },
  robots: { index: true, follow: true },
  twitter: { card: "summary_large_image", title: "GlobalVista — Your Gateway to Global Opportunities",
    description: "Verified scholarships, universities and countries with official sources." },
  other: { "theme-color": "#0B1F46" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", name: "GlobalVista", slogan: "Your Gateway to Global Opportunities", url: SITE_URL },
    { "@type": "WebSite", name: "GlobalVista", url: SITE_URL,
      potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search?q={query}`, "query-input": "required name=query" } },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <CurrencyProvider>
        <LanguageProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-global-blue focus:px-4 focus:py-2 focus:font-semibold focus:text-white">
            Skip to content
          </a>
          <Header />
          <main id="main" className="min-h-[60vh]">{children}</main>
          <Footer />
          <WhatsAppFloat />
          <ConsentAndOffline />
        </LanguageProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}

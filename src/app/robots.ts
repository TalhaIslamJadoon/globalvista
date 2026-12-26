export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/types";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/profile", "/matches", "/saved", "/alerts", "/onboarding", "/login", "/register"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

export const dynamic = "force-static";
import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GlobalVista — Your Gateway to Global Opportunities",
    short_name: "GlobalVista",
    description: "Verified countries, institutions, programmes and scholarships with official sources.",
    start_url: "/", display: "standalone",
    background_color: "#F8FAFC", theme_color: "#0B1F46",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}

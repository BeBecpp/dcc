import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/supabase/public-env";

export default function robots(): MetadataRoute.Robots {
  const base = SITE_URL.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api", "/login", "/register", "/search", "/offline"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}

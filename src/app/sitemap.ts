import type { MetadataRoute } from "next";
import { createAnonClient } from "@/lib/supabase/anon";
import { SITE_URL } from "@/lib/supabase/public-env";

// Regenerate at most hourly; content is public only (anon client, RLS applies).
export const revalidate = 3600;

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/councils", priority: 0.8, changeFrequency: "monthly" },
  { path: "/news", priority: 0.9, changeFrequency: "daily" },
  { path: "/events", priority: 0.9, changeFrequency: "daily" },
  { path: "/opportunities", priority: 0.7, changeFrequency: "weekly" },
  { path: "/projects", priority: 0.7, changeFrequency: "weekly" },
  { path: "/resources", priority: 0.6, changeFrequency: "weekly" },
  { path: "/transparency", priority: 0.6, changeFrequency: "monthly" },
  { path: "/help", priority: 0.9, changeFrequency: "monthly" },
  { path: "/join", priority: 0.8, changeFrequency: "monthly" },
  { path: "/feedback", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL.replace(/\/$/, "");
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({ url: `${base}${r.path}`, lastModified: now, changeFrequency: r.changeFrequency, priority: r.priority }));

  try {
    const supabase = createAnonClient();
    const nowIso = now.toISOString();
    const [soums, news, events] = await Promise.all([
      supabase.from("soums").select("slug, updated_at").order("sort_order"),
      supabase.from("news_posts").select("slug, updated_at").in("status", ["published", "scheduled"]).lte("publish_at", nowIso).order("publish_at", { ascending: false }).limit(5000),
      supabase.from("events").select("slug, updated_at").in("status", ["published", "scheduled"]).lte("publish_at", nowIso).order("starts_at", { ascending: false }).limit(5000),
    ]);
    for (const s of soums.data ?? []) entries.push({ url: `${base}/councils/${s.slug}`, lastModified: new Date(s.updated_at), changeFrequency: "monthly", priority: 0.7 });
    for (const n of news.data ?? []) entries.push({ url: `${base}/news/${n.slug}`, lastModified: new Date(n.updated_at), changeFrequency: "monthly", priority: 0.6 });
    for (const e of events.data ?? []) entries.push({ url: `${base}/events/${e.slug}`, lastModified: new Date(e.updated_at), changeFrequency: "weekly", priority: 0.6 });
  } catch {
    // Database unavailable: still serve the static routes.
  }
  return entries;
}

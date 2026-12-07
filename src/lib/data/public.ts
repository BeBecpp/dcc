import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { publicStorageUrl } from "@/lib/supabase/public-env";
import type { Tables } from "@/types/database";
import { contentValue } from "@/lib/content";

export type Soum = Tables<"soums">;
export type StatItem = { label: string; value: string; source?: string };
export type LeaderItem = { role: string; name: string };

const NEWS_FIELDS = "id, slug, title, excerpt, publish_at, featured, tags, author_display, soum_id, category:news_categories(slug,name), cover:media_assets!news_posts_cover_media_id_fkey(path,alt), soum:soums(slug,name)";

export type NewsListItem = {
  id: string; slug: string; title: string; excerpt: string | null; publish_at: string | null; featured: boolean; tags: string[];
  author_display: string | null; soum_id: string | null;
  category: { slug: string; name: string } | null; cover: { path: string; alt: string } | null; soum: { slug: string; name: string } | null;
};

export function mediaUrl(path: string | null | undefined) {
  return path ? publicStorageUrl("public-media", path) : null;
}

export const getSoums = cache(async (): Promise<Soum[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("soums").select("*").order("sort_order");
  return data ?? [];
});

export const getSoum = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase.from("soums").select("*").eq("slug", slug).maybeSingle();
  return data;
});

export async function getNews(opts: { limit?: number; offset?: number; category?: string; soumId?: string; q?: string } = {}) {
  const supabase = await createClient();
  let query = supabase.from("news_posts").select(NEWS_FIELDS, { count: "exact" })
    .in("status", ["published", "scheduled"]).lte("publish_at", new Date().toISOString())
    .order("publish_at", { ascending: false });
  if (opts.soumId) query = query.eq("soum_id", opts.soumId);
  if (opts.category) {
    const { data: cat } = await supabase.from("news_categories").select("id").eq("slug", opts.category).maybeSingle();
    if (cat) query = query.eq("category_id", cat.id);
  }
  if (opts.q && opts.q.trim().length >= 2) {
    const term = `%${opts.q.trim().slice(0, 80).replace(/[%_\\,()]/g, " ")}%`;
    query = query.or(`title.ilike.${term},excerpt.ilike.${term}`);
  }
  const limit = opts.limit ?? 12;
  const offset = opts.offset ?? 0;
  const { data, count } = await query.range(offset, offset + limit - 1);
  return { items: (data ?? []) as unknown as NewsListItem[], count: count ?? 0 };
}

export const getNewsPost = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase.from("news_posts")
    .select(`${NEWS_FIELDS}, body_html, seo_title, seo_description, gallery, category_id`)
    .eq("slug", slug).maybeSingle();
  return data as (NewsListItem & { body_html: string; seo_title: string | null; seo_description: string | null; gallery: string[]; category_id: string | null }) | null;
});

export async function getGallery(ids: string[]) {
  if (!ids.length) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("media_assets").select("id, path, alt, width, height").in("id", ids);
  return data ?? [];
}

export async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase.from("news_categories").select("*").order("sort_order");
  return data ?? [];
}

const EVENT_FIELDS = "id, slug, title, summary, location_name, starts_at, ends_at, registration_enabled, registration_deadline, capacity, soum:soums(slug,name), cover:media_assets!events_cover_media_id_fkey(path,alt)";
export type EventListItem = {
  id: string; slug: string; title: string; summary: string | null; location_name: string | null; starts_at: string; ends_at: string | null;
  registration_enabled: boolean; registration_deadline: string | null; capacity: number | null;
  soum: { slug: string; name: string } | null; cover: { path: string; alt: string } | null;
};

export async function getEvents(opts: { when?: "upcoming" | "past"; limit?: number; soumId?: string } = {}) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  let query = supabase.from("events").select(EVENT_FIELDS)
    .in("status", ["published", "scheduled"]).lte("publish_at", now);
  if (opts.soumId) query = query.eq("soum_id", opts.soumId);
  query = opts.when === "past"
    ? query.lt("starts_at", now).order("starts_at", { ascending: false })
    : query.gte("starts_at", new Date(Date.now() - 6 * 3600_000).toISOString()).order("starts_at", { ascending: true });
  const { data } = await query.limit(opts.limit ?? 24);
  return (data ?? []) as unknown as EventListItem[];
}

export const getEvent = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase.from("events").select(`${EVENT_FIELDS}, body_html, registration_opens_at, waitlist_enabled`).eq("slug", slug).maybeSingle();
  return data as (EventListItem & { body_html: string; registration_opens_at: string | null; waitlist_enabled: boolean }) | null;
});

export async function getProjects(opts: { limit?: number; soumId?: string; featured?: boolean } = {}) {
  const supabase = await createClient();
  let query = supabase.from("projects").select("id, slug, title, summary, body_html, year, featured, soum:soums(slug,name), cover:media_assets!projects_cover_media_id_fkey(path,alt)")
    .in("status", ["published", "scheduled"]).lte("publish_at", new Date().toISOString())
    .order("featured", { ascending: false }).order("year", { ascending: false, nullsFirst: false });
  if (opts.soumId) query = query.eq("soum_id", opts.soumId);
  if (opts.featured) query = query.eq("featured", true);
  const { data } = await query.limit(opts.limit ?? 30);
  return (data ?? []) as unknown as Array<{ id: string; slug: string; title: string; summary: string | null; body_html: string; year: number | null; featured: boolean; soum: { slug: string; name: string } | null; cover: { path: string; alt: string } | null }>;
}

export async function getOpportunities(opts: { limit?: number; soumId?: string } = {}) {
  const supabase = await createClient();
  let query = supabase.from("opportunities").select("id, slug, title, summary, body_html, kind, deadline, age_bands, soum:soums(slug,name)")
    .in("status", ["published", "scheduled"]).lte("publish_at", new Date().toISOString())
    .order("deadline", { ascending: true, nullsFirst: false });
  if (opts.soumId) query = query.eq("soum_id", opts.soumId);
  const { data } = await query.limit(opts.limit ?? 30);
  return (data ?? []) as unknown as Array<{ id: string; slug: string; title: string; summary: string | null; body_html: string; kind: keyof typeof import("@/lib/format").OPPORTUNITY_KIND_LABELS; deadline: string | null; age_bands: string[]; soum: { slug: string; name: string } | null }>;
}

export async function getResources(opts: { transparency?: boolean } = {}) {
  const supabase = await createClient();
  let query = supabase.from("resources").select("id, title, description, category, file_path, external_url, publish_at, is_transparency")
    .in("status", ["published", "scheduled"]).lte("publish_at", new Date().toISOString()).order("publish_at", { ascending: false });
  if (opts.transparency !== undefined) query = query.eq("is_transparency", opts.transparency);
  const { data } = await query.limit(100);
  return data ?? [];
}

export async function getActiveAnnouncements() {
  const supabase = await createClient();
  const { data } = await supabase.from("announcements").select("id, message, link_url, level").order("starts_at", { ascending: false }).limit(3);
  return data ?? [];
}

export async function getPartners() {
  const supabase = await createClient();
  const { data } = await supabase.from("partners").select("id, name, logo_path, url").order("sort_order");
  return data ?? [];
}

export const getFlags = cache(async (): Promise<Record<string, boolean>> => {
  const supabase = await createClient();
  const { data } = await supabase.from("feature_flags").select("key, enabled");
  return Object.fromEntries((data ?? []).map((f) => [f.key, f.enabled]));
});

export const getSettings = cache(async (): Promise<Record<string, unknown>> => {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value");
  return Object.fromEntries((data ?? []).map((s) => [s.key, s.value]));
});

/** Editable site copy: returns a reader that falls back to the registry default. */
export async function getContent() {
  const settings = await getSettings();
  return (key: string) => contentValue(settings, key);
}

export function asStats(value: unknown): StatItem[] {
  return Array.isArray(value) ? (value as StatItem[]).filter((s) => s && typeof s.label === "string" && typeof s.value === "string") : [];
}
export function asLeaders(value: unknown): LeaderItem[] {
  return Array.isArray(value) ? (value as LeaderItem[]).filter((s) => s && typeof s.role === "string" && typeof s.name === "string") : [];
}

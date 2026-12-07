"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { sanitizeRichText } from "@/lib/security/sanitize";
import type { Json } from "@/types/database";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optLocalDate, optText, optUuid, parseTags, parseWith, resolveSlug, text } from "../../_lib/validation";
import { NOT_SAVED, canManageContent, canPublish, dbError, isUuid, resolvePublication, revalidate } from "../../_lib/server";

const NewsSchema = z.object({
  id: optUuid,
  title: text(3, 200),
  slug: optText(120),
  excerpt: optText(400),
  body_html: z.string().max(200_000, "Мэдээний бие хэт урт байна.").default(""),
  body_json: z.string().max(400_000).optional(),
  category_id: optUuid,
  soum_id: optUuid,
  tags: optText(600),
  cover_media_id: optUuid,
  featured: checkbox,
  status: z.enum(["draft", "in_review", "scheduled", "published", "archived"]),
  publish_at: optLocalDate,
  author_display: optText(80),
  seo_title: optText(70),
  seo_description: optText(170),
});

function parseJson(raw: string | undefined): Json | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Json;
    return value && typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}

export async function saveNews(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.news);
  if (!user) return DENIED;
  const parsed = parseWith(NewsSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;

  const slug = resolveSlug(v.slug, v.title);
  if (!slug) return { error: "Slug үүсгэж чадсангүй.", fieldErrors: { slug: "Зөвхөн латин жижиг үсэг, тоо, зураас (3–120)." } };
  if (!canManageContent(user, v.soum_id)) return { error: "Энэ суманд мэдээ оруулах эрх танд алга.", fieldErrors: { soum_id: "Өөрийн хариуцсан сумыг сонгоно уу." } };

  const supabase = await createClient();
  let existing: { slug: string; publish_at: string | null } | null = null;
  if (v.id) {
    const { data } = await supabase.from("news_posts").select("slug, publish_at").eq("id", v.id).maybeSingle();
    if (!data) return NOT_SAVED;
    existing = data;
  }
  const pub = resolvePublication(user, v.soum_id, v.status, v.publish_at, existing?.publish_at);
  if (pub.state) return pub.state;

  const body = sanitizeRichText(v.body_html);
  const row = {
    title: v.title,
    slug,
    excerpt: v.excerpt,
    body_html: body,
    body_json: body ? parseJson(v.body_json) : null,
    category_id: v.category_id,
    soum_id: v.soum_id,
    tags: parseTags(v.tags),
    cover_media_id: v.cover_media_id,
    featured: v.featured,
    status: pub.status,
    publish_at: pub.publish_at,
    author_display: v.author_display,
    seo_title: v.seo_title,
    seo_description: v.seo_description,
  };

  let id = v.id;
  if (id) {
    // Keep the stored JSON when the editor was not touched (hidden JSON input is empty).
    const update = v.body_json ? row : (({ body_json, ...rest }) => { void body_json; return rest; })(row);
    const { data, error } = await supabase.from("news_posts").update(update).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { data, error } = await supabase.from("news_posts").insert({ ...row, author_id: user.id }).select("id").single();
    if (error) return dbError(error);
    id = data.id;
  }

  revalidate("/", "/news", `/news/${slug}`, existing && existing.slug !== slug ? `/news/${existing.slug}` : null, "/admin/news");
  if (!v.id) redirect(`/admin/news/${id}?created=1`);
  const live = pub.status === "published";
  return { ok: true, message: live ? "Мэдээ хадгалагдаж, нийтлэгдлээ." : pub.status === "scheduled" ? "Мэдээ товлогдлоо." : pub.status === "in_review" ? "Мэдээ хянуулахаар илгээгдлээ." : "Мэдээ хадгалагдлаа." };
}

export async function deleteNews(id: string): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.news);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data: post } = await supabase.from("news_posts").select("slug, soum_id").eq("id", id).maybeSingle();
  if (!post) return NOT_SAVED;
  if (!canPublish(user, post.soum_id)) return { error: "Мэдээ устгах эрх зөвхөн нийтлэх эрхтэй админд байна." };
  const { data, error } = await supabase.from("news_posts").delete().eq("id", id).select("id");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  revalidate("/", "/news", `/news/${post.slug}`, "/admin/news");
  redirect("/admin/news?deleted=1");
}

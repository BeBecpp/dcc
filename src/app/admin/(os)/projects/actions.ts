"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optInt, optLocalDate, optText, optUuid, parseWith, resolveSlug, text } from "../../_lib/validation";
import { NOT_SAVED, canManageContent, canPublish, dbError, isUuid, resolvePublication, revalidate } from "../../_lib/server";

const ProjectSchema = z.object({
  id: optUuid,
  title: text(3, 200),
  slug: optText(120),
  summary: optText(400),
  body_html: z.string().max(100_000, "Тайлбар хэт урт байна.").default(""),
  soum_id: optUuid,
  year: optInt(2000, 2100),
  featured: checkbox,
  cover_media_id: optUuid,
  status: z.enum(["draft", "in_review", "scheduled", "published", "archived"]),
  publish_at: optLocalDate,
});

export async function saveProject(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.projects);
  if (!user) return DENIED;
  const parsed = parseWith(ProjectSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  const slug = resolveSlug(v.slug, v.title);
  if (!slug) return { error: "Slug үүсгэж чадсангүй.", fieldErrors: { slug: "Зөвхөн латин жижиг үсэг, тоо, зураас (3–120)." } };
  if (!canManageContent(user, v.soum_id)) return { error: "Энэ суманд төсөл оруулах эрх танд алга.", fieldErrors: { soum_id: "Өөрийн хариуцсан сумыг сонгоно уу." } };

  const supabase = await createClient();
  let existingPublishAt: string | null = null;
  if (v.id) {
    const { data } = await supabase.from("projects").select("publish_at").eq("id", v.id).maybeSingle();
    if (!data) return NOT_SAVED;
    existingPublishAt = data.publish_at;
  }
  const pub = resolvePublication(user, v.soum_id, v.status, v.publish_at, existingPublishAt);
  if (pub.state) return pub.state;
  const row = { title: v.title, slug, summary: v.summary, body_html: sanitizeRichText(v.body_html), soum_id: v.soum_id, year: v.year, featured: v.featured, cover_media_id: v.cover_media_id, status: pub.status, publish_at: pub.publish_at };

  let id = v.id;
  if (id) {
    const { data, error } = await supabase.from("projects").update(row).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { data, error } = await supabase.from("projects").insert({ ...row, created_by: user.id }).select("id").single();
    if (error) return dbError(error);
    id = data.id;
  }
  revalidate("/", "/projects", "/admin/projects");
  if (!v.id) redirect(`/admin/projects/${id}?created=1`);
  return { ok: true, message: pub.status === "published" ? "Төсөл хадгалагдаж, нийтлэгдлээ." : "Төсөл хадгалагдлаа." };
}

export async function deleteProject(id: string): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.projects);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data: p } = await supabase.from("projects").select("soum_id").eq("id", id).maybeSingle();
  if (!p) return NOT_SAVED;
  if (!canPublish(user, p.soum_id)) return { error: "Устгах эрх зөвхөн нийтлэх эрхтэй админд байна." };
  const { data, error } = await supabase.from("projects").delete().eq("id", id).select("id");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  revalidate("/", "/projects", "/admin/projects");
  redirect("/admin/projects?deleted=1");
}

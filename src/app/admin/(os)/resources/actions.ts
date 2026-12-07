"use server";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optHttps, optLocalDate, optText, optUuid, parseWith, text } from "../../_lib/validation";
import { NOT_SAVED, canPublish, dbError, isUuid, resolvePublication, revalidate } from "../../_lib/server";

/** Roles allowed by both the resources table policies and the 'resources' storage policies. */
const WRITERS = ["super_admin", "council_admin", "editor"] as const;
const MIME: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };
const MAX_BYTES = 25 * 1024 * 1024;

export async function prepareResourceUpload(meta: { name: string; type: string; size: number }): Promise<{ path?: string; error?: string }> {
  const user = await checkStaff(WRITERS);
  if (!user) return { error: DENIED.error };
  const ext = MIME[meta?.type];
  if (!ext) return { error: "Зөвхөн PDF, JPG, PNG файл байршуулна." };
  if (!Number.isFinite(meta.size) || meta.size <= 0 || meta.size > MAX_BYTES) return { error: "Файлын хэмжээ 25 МБ-аас ихгүй байна." };
  const now = new Date();
  return { path: `files/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}` };
}

const ResourceSchema = z.object({
  id: optUuid,
  title: text(3, 200),
  description: optText(600),
  category: z.enum(["general", "guide", "policy", "report", "template"]),
  file_path: optText(200).refine((v) => v === null || /^files\/[a-z0-9/_.-]{3,190}$/.test(v), "Файлын зам буруу."),
  external_url: optHttps,
  is_transparency: checkbox,
  status: z.enum(["draft", "in_review", "scheduled", "published", "archived"]),
  publish_at: optLocalDate,
});

export async function saveResource(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(WRITERS);
  if (!user) return DENIED;
  const parsed = parseWith(ResourceSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  if (!v.file_path && !v.external_url) return { error: "Файл байршуулах эсвэл https:// холбоос оруулна уу.", fieldErrors: { external_url: "Файл эсвэл холбоосын аль нэг заавал." } };

  const supabase = await createClient();
  let existingPublishAt: string | null = null;
  if (v.id) {
    const { data } = await supabase.from("resources").select("publish_at").eq("id", v.id).maybeSingle();
    if (!data) return NOT_SAVED;
    existingPublishAt = data.publish_at;
  }
  const pub = resolvePublication(user, null, v.status, v.publish_at, existingPublishAt);
  if (pub.state) return pub.state;
  const row = { title: v.title, description: v.description, category: v.category, file_path: v.file_path, external_url: v.external_url, is_transparency: v.is_transparency, status: pub.status, publish_at: pub.publish_at };

  let id = v.id;
  if (id) {
    const { data, error } = await supabase.from("resources").update(row).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { data, error } = await supabase.from("resources").insert({ ...row, created_by: user.id }).select("id").single();
    if (error) return dbError(error);
    id = data.id;
  }
  revalidate("/resources", "/transparency", "/admin/resources");
  if (!v.id) redirect(`/admin/resources/${id}?created=1`);
  return { ok: true, message: "Материал хадгалагдлаа." };
}

export async function deleteResource(id: string): Promise<ActionState> {
  const user = await checkStaff(["super_admin", "council_admin"]);
  if (!user || !isUuid(id) || !canPublish(user, null)) return DENIED;
  const supabase = await createClient();
  const { data, error } = await supabase.from("resources").delete().eq("id", id).select("id, file_path");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  if (data[0].file_path) await supabase.storage.from("resources").remove([data[0].file_path]);
  revalidate("/resources", "/transparency", "/admin/resources");
  redirect("/admin/resources?deleted=1");
}

"use server";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optInt, optText, optUuid, parseWith, text, uuid } from "../../_lib/validation";
import { NOT_SAVED, dbError, isUuid, revalidate, type Db } from "../../_lib/server";

const MIME: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const MAX_BYTES = 8 * 1024 * 1024;

const Meta = z.object({
  alt: text(3, 300),
  credit: optText(160),
  contains_children: checkbox,
  consent_id: optUuid,
});

async function consentProblem(supabase: Db, containsChildren: boolean, consentId: string | null): Promise<ActionState | null> {
  if (!containsChildren) return null;
  if (!consentId) return { error: "Хүүхэд харагдах зурагт хүчинтэй зөвшөөрлийн бүртгэл заавал сонгоно.", fieldErrors: { consent_id: "Зөвшөөрөл сонгоно уу." } };
  const { data } = await supabase.from("publication_consents").select("revoked_at, expires_at").eq("id", consentId).maybeSingle();
  const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
  if (!data || data.revoked_at || (data.expires_at && data.expires_at < today)) {
    return { error: "Сонгосон зөвшөөрөл хүчингүй (цуцлагдсан эсвэл хугацаа дууссан).", fieldErrors: { consent_id: "Хүчинтэй зөвшөөрөл сонгоно уу." } };
  }
  return null;
}

/** Step 1: server approves the file + metadata and picks the object path. The browser then uploads with its own session. */
export async function prepareMediaUpload(input: { name: string; type: string; size: number; alt: string; credit: string; contains_children: boolean; consent_id: string }): Promise<ActionState & { path?: string }> {
  const user = await checkStaff(MODULE_ACCESS.media);
  if (!user) return DENIED;
  const ext = MIME[input?.type];
  if (!ext) return { error: "Зөвхөн JPG, PNG, WEBP, AVIF зураг байршуулна." };
  if (!Number.isFinite(input.size) || input.size <= 0 || input.size > MAX_BYTES) return { error: "Зургийн хэмжээ 8 МБ-аас ихгүй байна." };
  const parsed = parseWith(Meta, { alt: input.alt, credit: input.credit, contains_children: input.contains_children ? "on" : "", consent_id: input.consent_id });
  if (parsed.state) return parsed.state;
  const supabase = await createClient();
  const problem = await consentProblem(supabase, parsed.data.contains_children, parsed.data.consent_id);
  if (problem) return problem;
  const now = new Date();
  return { ok: true, path: `images/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}` };
}

const CreateSchema = Meta.extend({
  path: z.string().regex(/^images\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/, "Файлын зам буруу."),
  width: optInt(1, 20000),
  height: optInt(1, 20000),
});

/** Step 2: record the uploaded object in media_assets (the DB check enforces consent for images of children). */
export async function createMediaAsset(input: Record<string, string>): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.media);
  if (!user) return DENIED;
  const parsed = parseWith(CreateSchema, input);
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  const supabase = await createClient();
  const problem = await consentProblem(supabase, v.contains_children, v.consent_id);
  if (problem) return problem;
  const { error } = await supabase.from("media_assets").insert({
    path: v.path,
    alt: v.alt,
    credit: v.credit,
    contains_children: v.contains_children,
    consent_id: v.contains_children ? v.consent_id : null,
    width: v.width,
    height: v.height,
    uploaded_by: user.id,
  });
  if (error) return dbError(error);
  revalidate("/admin/media");
  return { ok: true, message: "Зураг медиа санд нэмэгдлээ." };
}

const UpdateSchema = Meta.extend({ id: uuid });

export async function updateMediaAsset(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.media);
  if (!user) return DENIED;
  const parsed = parseWith(UpdateSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  const supabase = await createClient();
  const problem = await consentProblem(supabase, v.contains_children, v.consent_id);
  if (problem) return problem;
  const { data, error } = await supabase
    .from("media_assets")
    .update({ alt: v.alt, credit: v.credit, contains_children: v.contains_children, consent_id: v.contains_children ? v.consent_id : null })
    .eq("id", v.id)
    .select("id")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return NOT_SAVED;
  revalidate("/admin/media", "/", "/news", "/events", "/projects");
  return { ok: true, message: "Зургийн мэдээлэл хадгалагдлаа." };
}

/** media_delete + storage delete policies: super/council admins only. */
export async function deleteMediaAsset(id: string): Promise<ActionState> {
  const user = await checkStaff(["super_admin", "council_admin"]);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data, error } = await supabase.from("media_assets").delete().eq("id", id).select("path");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  await supabase.storage.from("public-media").remove([data[0].path]);
  revalidate("/admin/media", "/", "/news", "/events", "/projects");
  redirect("/admin/media?deleted=1");
}

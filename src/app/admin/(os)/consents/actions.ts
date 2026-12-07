"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optDate, optText, optUuid, parseWith, text } from "../../_lib/validation";
import { NOT_SAVED, dbError, revalidate } from "../../_lib/server";

const Schema = z.object({
  id: optUuid,
  title: text(3, 200),
  scope: text(3, 2000),
  obtained_from: z.enum(["guardian", "participant_adult", "school", "organization"]),
  document_reference: optText(200),
  obtained_at: optDate,
  expires_at: optDate,
  revoked: checkbox,
});

export async function saveConsent(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.consents);
  if (!user) return DENIED;
  const parsed = parseWith(Schema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  if (!v.obtained_at) return { error: "Зөвшөөрөл авсан огноог оруулна уу.", fieldErrors: { obtained_at: "Заавал бөглөнө." } };
  if (v.expires_at && v.expires_at < v.obtained_at) return { error: "Дуусах огноо авсан огнооноос хойш байна.", fieldErrors: { expires_at: "Огноогоо шалгана уу." } };
  const supabase = await createClient();
  const base = { title: v.title, scope: v.scope, obtained_from: v.obtained_from, document_reference: v.document_reference, obtained_at: v.obtained_at, expires_at: v.expires_at };
  let id = v.id;
  if (id) {
    const { data: current } = await supabase.from("publication_consents").select("revoked_at").eq("id", id).maybeSingle();
    if (!current) return NOT_SAVED;
    const revoked_at = v.revoked ? (current.revoked_at ?? new Date().toISOString()) : null;
    const { data, error } = await supabase.from("publication_consents").update({ ...base, revoked_at }).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { data, error } = await supabase.from("publication_consents").insert({ ...base, revoked_at: v.revoked ? new Date().toISOString() : null, created_by: user.id }).select("id").single();
    if (error) return dbError(error);
    id = data.id;
  }
  // Revoking/expiring consent hides affected images from the public immediately (RLS on media_assets).
  revalidate("/admin/consents", "/admin/media", "/", "/news", "/events", "/projects");
  if (!v.id) redirect(`/admin/consents/${id}?created=1`);
  return { ok: true, message: v.revoked ? "Зөвшөөрөл цуцлагдсан гэж тэмдэглэгдлээ. Холбогдох зургууд олон нийтэд харагдахгүй болно." : "Зөвшөөрлийн бүртгэл хадгалагдлаа." };
}

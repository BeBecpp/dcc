"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { DENIED, type ActionState } from "../../_lib/types";
import { formObject, optLocalDate, optText, optUuid, parseWith, resolveSlug, stringList, text } from "../../_lib/validation";
import { NOT_SAVED, canManageContent, canPublish, dbError, isUuid, resolvePublication, revalidate } from "../../_lib/server";

const AGE = ["under_10", "10_12", "13_15", "16_18"] as const;

const OpportunitySchema = z.object({
  id: optUuid,
  title: text(3, 200),
  slug: optText(120),
  summary: optText(400),
  body_html: z.string().max(100_000, "Тайлбар хэт урт байна.").default(""),
  kind: z.enum(["volunteer", "project_call", "membership_campaign", "event_role", "other"]),
  soum_id: optUuid,
  deadline: optLocalDate,
  age_bands: stringList.pipe(z.array(z.enum(AGE)).max(4)),
  status: z.enum(["draft", "in_review", "scheduled", "published", "archived"]),
  publish_at: optLocalDate,
});

export async function saveOpportunity(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.opportunities);
  if (!user) return DENIED;
  const parsed = parseWith(OpportunitySchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  const slug = resolveSlug(v.slug, v.title);
  if (!slug) return { error: "Slug үүсгэж чадсангүй.", fieldErrors: { slug: "Зөвхөн латин жижиг үсэг, тоо, зураас (3–120)." } };
  if (!canManageContent(user, v.soum_id)) return { error: "Энэ суманд боломж оруулах эрх танд алга.", fieldErrors: { soum_id: "Өөрийн хариуцсан сумыг сонгоно уу." } };

  const supabase = await createClient();
  let existingPublishAt: string | null = null;
  if (v.id) {
    const { data } = await supabase.from("opportunities").select("publish_at").eq("id", v.id).maybeSingle();
    if (!data) return NOT_SAVED;
    existingPublishAt = data.publish_at;
  }
  const pub = resolvePublication(user, v.soum_id, v.status, v.publish_at, existingPublishAt);
  if (pub.state) return pub.state;
  const row = { title: v.title, slug, summary: v.summary, body_html: sanitizeRichText(v.body_html), kind: v.kind, soum_id: v.soum_id, deadline: v.deadline, age_bands: Array.from(new Set(v.age_bands)), status: pub.status, publish_at: pub.publish_at };

  let id = v.id;
  if (id) {
    const { data, error } = await supabase.from("opportunities").update(row).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { data, error } = await supabase.from("opportunities").insert({ ...row, created_by: user.id }).select("id").single();
    if (error) return dbError(error);
    id = data.id;
  }
  revalidate("/", "/opportunities", "/admin/opportunities");
  if (!v.id) redirect(`/admin/opportunities/${id}?created=1`);
  return { ok: true, message: pub.status === "published" ? "Боломж хадгалагдаж, нийтлэгдлээ." : "Боломж хадгалагдлаа." };
}

export async function deleteOpportunity(id: string): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.opportunities);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data: o } = await supabase.from("opportunities").select("soum_id").eq("id", id).maybeSingle();
  if (!o) return NOT_SAVED;
  if (!canPublish(user, o.soum_id)) return { error: "Устгах эрх зөвхөн нийтлэх эрхтэй админд байна." };
  const { data, error } = await supabase.from("opportunities").delete().eq("id", id).select("id");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  revalidate("/", "/opportunities", "/admin/opportunities");
  redirect("/admin/opportunities?deleted=1");
}

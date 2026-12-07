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

const EventSchema = z.object({
  id: optUuid,
  title: text(3, 200),
  slug: optText(120),
  summary: optText(400),
  body_html: z.string().max(100_000, "Тайлбар хэт урт байна.").default(""),
  location_name: optText(200),
  soum_id: optUuid,
  starts_at: optLocalDate,
  ends_at: optLocalDate,
  capacity: optInt(1, 10000),
  registration_enabled: checkbox,
  registration_opens_at: optLocalDate,
  registration_deadline: optLocalDate,
  waitlist_enabled: checkbox,
  cover_media_id: optUuid,
  status: z.enum(["draft", "in_review", "scheduled", "published", "archived"]),
  publish_at: optLocalDate,
});

export async function saveEvent(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.events);
  if (!user) return DENIED;
  const parsed = parseWith(EventSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;

  const fieldErrors: Record<string, string> = {};
  if (!v.starts_at) fieldErrors.starts_at = "Эхлэх огноо, цагийг оруулна уу.";
  if (v.starts_at && v.ends_at && v.ends_at < v.starts_at) fieldErrors.ends_at = "Дуусах цаг эхлэхээс өмнө байж болохгүй.";
  if (v.registration_opens_at && v.registration_deadline && v.registration_deadline < v.registration_opens_at) fieldErrors.registration_deadline = "Бүртгэл хаагдах огноо нээгдэхээс хойш байна.";
  if (v.starts_at && v.registration_deadline && v.registration_deadline > v.starts_at) fieldErrors.registration_deadline = "Бүртгэл арга хэмжээ эхлэхээс өмнө хаагдана.";
  const slug = resolveSlug(v.slug, v.title);
  if (!slug) fieldErrors.slug = "Зөвхөн латин жижиг үсэг, тоо, зураас (3–120).";
  if (Object.keys(fieldErrors).length) return { error: "Маягтад алдаа байна. Тэмдэглэсэн талбаруудыг засна уу.", fieldErrors };
  if (!canManageContent(user, v.soum_id)) return { error: "Энэ суманд арга хэмжээ оруулах эрх танд алга.", fieldErrors: { soum_id: "Өөрийн хариуцсан сумыг сонгоно уу." } };

  const supabase = await createClient();
  let existing: { slug: string; publish_at: string | null } | null = null;
  if (v.id) {
    const { data } = await supabase.from("events").select("slug, publish_at").eq("id", v.id).maybeSingle();
    if (!data) return NOT_SAVED;
    existing = data;
  }
  const pub = resolvePublication(user, v.soum_id, v.status, v.publish_at, existing?.publish_at);
  if (pub.state) return pub.state;

  const row = {
    title: v.title,
    slug: slug!,
    summary: v.summary,
    body_html: sanitizeRichText(v.body_html),
    location_name: v.location_name,
    soum_id: v.soum_id,
    starts_at: v.starts_at!,
    ends_at: v.ends_at,
    capacity: v.capacity,
    registration_enabled: v.registration_enabled,
    registration_opens_at: v.registration_opens_at,
    registration_deadline: v.registration_deadline,
    waitlist_enabled: v.waitlist_enabled,
    cover_media_id: v.cover_media_id,
    status: pub.status,
    publish_at: pub.publish_at,
  };

  let id = v.id;
  if (id) {
    const { data, error } = await supabase.from("events").update(row).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { data, error } = await supabase.from("events").insert({ ...row, created_by: user.id }).select("id").single();
    if (error) return dbError(error);
    id = data.id;
  }
  revalidate("/", "/events", `/events/${slug}`, existing && existing.slug !== slug ? `/events/${existing.slug}` : null, "/admin/events");
  if (!v.id) redirect(`/admin/events/${id}?created=1`);
  return { ok: true, message: pub.status === "published" ? "Арга хэмжээ хадгалагдаж, нийтлэгдлээ." : "Арга хэмжээ хадгалагдлаа." };
}

export async function deleteEvent(id: string): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.events);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data: ev } = await supabase.from("events").select("slug, soum_id").eq("id", id).maybeSingle();
  if (!ev) return NOT_SAVED;
  if (!canPublish(user, ev.soum_id)) return { error: "Арга хэмжээ устгах эрх зөвхөн нийтлэх эрхтэй админд байна." };
  const { data, error } = await supabase.from("events").delete().eq("id", id).select("id");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  revalidate("/", "/events", `/events/${ev.slug}`, "/admin/events");
  redirect("/admin/events?deleted=1");
}

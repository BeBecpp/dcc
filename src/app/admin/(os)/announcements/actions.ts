"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optLocalDate, optText, optUuid, parseWith, text } from "../../_lib/validation";
import { NOT_SAVED, dbError, isUuid, revalidate } from "../../_lib/server";

const Schema = z.object({
  id: optUuid,
  message: text(3, 280),
  link_url: optText(300).refine((v) => v === null || /^(\/[^\s]*|https:\/\/[^\s]+)$/.test(v), "Холбоос / эсвэл https:// -ээр эхэлнэ."),
  level: z.enum(["info", "important"]),
  starts_at: optLocalDate,
  ends_at: optLocalDate,
  active: checkbox,
});

export async function saveAnnouncement(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.announcements);
  if (!user) return DENIED;
  const parsed = parseWith(Schema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  const starts = v.starts_at ?? new Date().toISOString();
  if (v.ends_at && v.ends_at <= starts) return { error: "Дуусах хугацаа эхлэхээс хойш байна.", fieldErrors: { ends_at: "Огноогоо шалгана уу." } };
  const row = { message: v.message, link_url: v.link_url, level: v.level, starts_at: starts, ends_at: v.ends_at, active: v.active };
  const supabase = await createClient();
  if (v.id) {
    const { data, error } = await supabase.from("announcements").update(row).eq("id", v.id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { error } = await supabase.from("announcements").insert({ ...row, created_by: user.id });
    if (error) return dbError(error);
  }
  revalidate("/", "/admin/announcements");
  return { ok: true, message: v.active ? "Зарлал хадгалагдаж, идэвхжлээ." : "Зарлал хадгалагдлаа (идэвхгүй)." };
}

export async function deleteAnnouncement(id: string): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.announcements);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data, error } = await supabase.from("announcements").delete().eq("id", id).select("id");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  revalidate("/", "/admin/announcements");
  redirect("/admin/announcements?deleted=1");
}

"use server";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, hasAnyRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optEmail, optHttps, optPhone, optText, parseWith, text, uuid } from "../../_lib/validation";
import { NOT_SAVED, dbError, revalidate } from "../../_lib/server";

/** Parses a RowsEditor JSON payload, dropping fully empty rows. */
function rows(raw: unknown): unknown {
  if (typeof raw !== "string" || !raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return null;
    return value
      .filter((r) => r && typeof r === "object")
      .map((r) => Object.fromEntries(Object.entries(r as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" ? v.trim() : ""])))
      .filter((r) => Object.values(r).some((v) => v !== ""));
  } catch {
    return null;
  }
}

const Leader = z.object({ role: z.string().min(1, "Албан тушаал бичнэ.").max(80), name: z.string().min(1, "Нэр бичнэ.").max(80) });
const Stat = z.object({ label: z.string().min(1, "Нэр бичнэ.").max(60), value: z.string().min(1, "Утга бичнэ.").max(40), source: z.string().max(160).optional() });

const Schema = z.object({
  id: uuid,
  council_name: text(3, 120),
  intro: optText(4000),
  leadership: z.preprocess(rows, z.array(Leader, { error: "Удирдлагын мэдээлэл буруу." }).max(20)),
  stats: z.preprocess(rows, z.array(Stat, { error: "Статистикийн мэдээлэл буруу." }).max(12)),
  public_email: optEmail,
  public_phone: optPhone,
  facebook_url: optHttps,
  content_verified: checkbox,
});

export async function saveCouncil(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.councils);
  if (!user) return DENIED;
  const parsed = parseWith(Schema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  if (!hasAnyRole(user.roles, ["super_admin", "council_admin"]) && !user.soumIds.includes(v.id)) return DENIED;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("soums")
    .update({
      council_name: v.council_name,
      intro: v.intro,
      leadership: v.leadership,
      stats: v.stats.map((s) => (s.source ? s : { label: s.label, value: s.value })),
      public_email: v.public_email,
      public_phone: v.public_phone,
      facebook_url: v.facebook_url,
      content_verified: v.content_verified,
    })
    .eq("id", v.id)
    .select("slug")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return NOT_SAVED;
  revalidate("/", "/councils", `/councils/${data.slug}`, "/admin/councils");
  return { ok: true, message: "Сумын зөвлөлийн мэдээлэл хадгалагдлаа." };
}

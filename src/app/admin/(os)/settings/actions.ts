"use server";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { formObject, optEmail, optHttps, optPhone, optText, parseWith } from "../../_lib/validation";
import { dbError, revalidate } from "../../_lib/server";

const OrgSchema = z.object({
  contact_email: optEmail,
  contact_phone: optPhone,
  facebook_url: optHttps,
  address: optText(300),
});

export async function saveOrgSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.settings);
  if (!user) return DENIED;
  const parsed = parseWith(OrgSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  const supabase = await createClient();
  const entries: [string, string | null][] = [
    ["org.contact_email", v.contact_email],
    ["org.contact_phone", v.contact_phone],
    ["org.facebook_url", v.facebook_url],
    ["org.address", v.address],
  ];
  const set = entries.filter(([, val]) => val !== null).map(([key, value]) => ({ key, value: value as string, is_public: true, updated_by: user.id }));
  const cleared = entries.filter(([, val]) => val === null).map(([key]) => key);
  if (set.length) {
    const { error } = await supabase.from("site_settings").upsert(set, { onConflict: "key" });
    if (error) return dbError(error);
  }
  // site_settings.value is NOT NULL; an empty value is represented by removing the key.
  if (cleared.length) {
    const { error } = await supabase.from("site_settings").delete().in("key", cleared);
    if (error) return dbError(error);
  }
  revalidate("/", "/contact", "/about");
  revalidate("/admin/settings");
  return { ok: true, message: "Байгууллагын холбоо барих мэдээлэл хадгалагдлаа." };
}

function rows(raw: unknown): unknown {
  if (typeof raw !== "string" || !raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return null;
    return value
      .map((r) => ({ label: String(r?.label ?? "").trim(), value: String(r?.value ?? "").trim(), source: String(r?.source ?? "").trim() }))
      .filter((r) => r.label || r.value || r.source);
  } catch {
    return null;
  }
}

const StatsSchema = z.object({
  stats: z.preprocess(rows, z.array(z.object({ label: z.string().min(1, "Нэр бичнэ.").max(60), value: z.string().min(1, "Утга бичнэ.").max(40), source: z.string().max(160) }), { error: "Статистик буруу." }).max(6)),
});

export async function saveAimagStats(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.settings);
  if (!user) return DENIED;
  const parsed = parseWith(StatsSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const value = parsed.data.stats.map((s) => (s.source ? s : { label: s.label, value: s.value }));
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert({ key: "aimag.stats", value, is_public: true, updated_by: user.id }, { onConflict: "key" });
  if (error) return dbError(error);
  revalidate("/", "/admin/settings");
  return { ok: true, message: "Аймгийн статистик хадгалагдлаа." };
}

export async function setFeatureFlag(key: string, enabled: boolean): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.settings);
  if (!user || typeof key !== "string" || !/^[a-z0-9_]{2,60}$/.test(key) || typeof enabled !== "boolean") return DENIED;
  const supabase = await createClient();
  const { data: flag } = await supabase.from("feature_flags").select("locked").eq("key", key).maybeSingle();
  if (!flag) return { error: "Тохиргоо олдсонгүй." };
  if (flag.locked) return { error: "Энэ тохиргоо түгжээтэй. Зөвхөн хянагдсан шилжилтээр өөрчилнө." };
  const { data, error } = await supabase.from("feature_flags").update({ enabled, updated_by: user.id }).eq("key", key).eq("locked", false).select("key").maybeSingle();
  if (error) return dbError(error);
  if (!data) return { error: "Өөрчлөх эрх алга эсвэл тохиргоо түгжээтэй." };
  revalidate("/", "/admin/settings", "/admin");
  return { ok: true, message: enabled ? "Асаалаа." : "Унтраалаа." };
}

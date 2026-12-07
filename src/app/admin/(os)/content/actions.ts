"use server";
import { revalidatePath } from "next/cache";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { CONTENT_GROUPS } from "@/lib/content";
import { sanitizeRichText, plainText } from "@/lib/security/sanitize";
import { DENIED, type ActionState } from "../../_lib/types";
import { dbError, revalidate } from "../../_lib/server";

/**
 * Saves one content group. A value that is empty or equal to its default is
 * removed from site_settings, so the registry default (and future default
 * improvements) apply again.
 */
export async function saveContentGroup(groupId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.content);
  if (!user) return DENIED;
  const group = CONTENT_GROUPS.find((g) => g.id === groupId);
  if (!group) return { error: "Хэсэг олдсонгүй." };

  const fieldErrors: Record<string, string> = {};
  const upserts: { key: string; value: string; is_public: boolean; updated_by: string }[] = [];
  const resets: string[] = [];

  for (const field of group.fields) {
    const raw = form.get(field.key);
    let value = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
    if (field.kind === "rich") {
      value = sanitizeRichText(value);
      if (!plainText(value, 100000).trim()) value = "";
    } else if (field.kind === "text") {
      value = value.replace(/\s+/g, " ");
    }
    const length = field.kind === "rich" ? plainText(value, 100000).length : value.length;
    if (length > field.max) {
      fieldErrors[field.key] = `${field.max} тэмдэгтээс ихгүй байна.`;
      continue;
    }
    if (field.kind === "rich" && value.length > field.max * 4) {
      fieldErrors[field.key] = "Текст хэт урт байна.";
      continue;
    }
    if (!value || value === field.default) resets.push(field.key);
    else upserts.push({ key: field.key, value, is_public: true, updated_by: user.id });
  }
  if (Object.keys(fieldErrors).length) return { error: "Зарим талбарыг засна уу.", fieldErrors };

  const supabase = await createClient();
  if (upserts.length) {
    const { error } = await supabase.from("site_settings").upsert(upserts, { onConflict: "key" });
    if (error) return dbError(error);
  }
  if (resets.length) {
    const { error } = await supabase.from("site_settings").delete().in("key", resets);
    if (error) return dbError(error);
  }
  revalidate(...group.paths, "/admin/content");
  // Organisation name and footer copy appear in the shared layout of every page.
  if (group.id === "org" || group.id === "footer") revalidatePath("/", "layout");
  return { ok: true, message: `«${group.title}» хадгалагдлаа.` };
}

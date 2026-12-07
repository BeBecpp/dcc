"use server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { GRANTABLE_ROLES, ROLE_LABELS, type AppRole } from "@/lib/auth/roles";
import { BOOTSTRAP_ADMIN_EMAIL, MEMBER_EMAIL_DOMAIN, loginIdToEmail, normalizePhone, phoneFromMemberEmail } from "@/lib/auth/login-id";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database";
import { DENIED, type ActionState } from "../../_lib/types";
import { formObject, optText, parseWith, stringList, text } from "../../_lib/validation";
import { isUuid, revalidate } from "../../_lib/server";

const SUPER = ["super_admin"] as const;

function rpcError(message: string | undefined): string {
  const m = message ?? "";
  if (m.includes("cannot_remove_own_super_admin")) return "Өөрийн супер админ эрхийг хасах боломжгүй.";
  if (m.includes("last super_admin")) return "Сүүлчийн супер админы эрхийг хасах боломжгүй.";
  if (m.includes("member_role_is_permanent")) return "«Гишүүн» эрх үндсэн тул хасагдахгүй.";
  if (m.includes("login_taken")) return "Энэ утас/имэйлээр бүртгэл аль хэдийн байна.";
  if (m.includes("invalid_login")) return "Нэвтрэх нэр буруу байна.";
  if (m.includes("weak_password")) return "Түр нууц үг хамгийн багадаа 8 тэмдэгт байна.";
  if (m.includes("use_account_page")) return "Өөрийн нууц үгийг «Нууц үг солих» хуудаснаас солино уу.";
  if (m.includes("not_found")) return "Хэрэглэгч олдсонгүй.";
  if (m.includes("forbidden")) return "Энэ үйлдэлд супер админ эрх, хоёр шатлалт баталгаажуулалт шаардлагатай.";
  return "Үйлдэл амжилтгүй боллоо. Дахин оролдоно уу.";
}

/** Random temporary password without look-alike characters (always has letters and digits). */
function tempPassword(length = 12): string {
  const letters = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  const all = letters + digits;
  const chars = [letters[randomInt(letters.length)], digits[randomInt(digits.length)]];
  while (chars.length < length) chars.push(all[randomInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export async function setUserRole(userId: string, role: string, grant: boolean): Promise<ActionState> {
  const user = await checkStaff(SUPER);
  if (!user || !isUuid(userId) || typeof grant !== "boolean") return DENIED;
  if (!GRANTABLE_ROLES.includes(role as AppRole)) return { error: "Эрх буруу байна." };
  if (userId === user.id && role === "super_admin" && !grant) return { error: "Өөрийн супер админ эрхийг хасах боломжгүй." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_role", { p_user: userId, p_role: role as AppRole, p_grant: grant });
  if (error) return { error: rpcError(error.message) };
  revalidate("/admin/users");
  const label = ROLE_LABELS[role as AppRole];
  return { ok: true, message: grant ? `«${label}» эрх олголоо.` : `«${label}» эрхийг хаслаа.` };
}

export async function setUserSoumScope(userId: string, soumId: string, grant: boolean): Promise<ActionState> {
  const user = await checkStaff(SUPER);
  if (!user || !isUuid(userId) || !isUuid(soumId) || typeof grant !== "boolean") return DENIED;
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_soum_scope", { p_user: userId, p_soum: soumId, p_grant: grant });
  if (error) return { error: rpcError(error.message) };
  revalidate("/admin/users");
  return { ok: true, message: grant ? "Сумын хамрах хүрээ нэмэгдлээ." : "Сумын хамрах хүрээ хасагдлаа." };
}

const CreateSchema = z.object({
  login: text(5, 120),
  display_name: text(2, 80),
  age_band: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["under_10", "10_12", "13_15", "16_18"]).optional()),
  soum: optText(40),
  temp_password: optText(72),
  roles: stringList,
});

export async function createAccount(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(SUPER);
  if (!user) return DENIED;
  const parsed = parseWith(CreateSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;

  const phone = normalizePhone(v.login);
  const email = loginIdToEmail(v.login);
  if (!email || email === BOOTSTRAP_ADMIN_EMAIL || (!phone && email.endsWith(`@${MEMBER_EMAIL_DOMAIN}`))) {
    return { error: "Нэвтрэх нэрээ шалгана уу.", fieldErrors: { login: "8 оронтой утасны дугаар эсвэл зөв имэйл оруулна." } };
  }
  const password = v.temp_password ?? phone ?? tempPassword();
  if (password.length < 8) return { error: "Түр нууц үг хамгийн багадаа 8 тэмдэгт.", fieldErrors: { temp_password: "Хамгийн багадаа 8 тэмдэгт." } };
  const roles = v.roles.filter((r): r is AppRole => GRANTABLE_ROLES.includes(r as AppRole));

  const supabase = await createClient();
  let soumSlug: string | null = null;
  if (v.soum) {
    const { data: s } = await supabase.from("soums").select("slug").eq("slug", v.soum).maybeSingle();
    if (!s) return { error: "Сум олдсонгүй.", fieldErrors: { soum: "Сумаа дахин сонгоно уу." } };
    soumSlug = s.slug;
  }
  const { data: newId, error } = await supabase.rpc("admin_create_account", {
    p_email: email,
    p_temp_password: password,
    p_display_name: v.display_name,
    // Staff accounts may have no age band / soum; the RPC accepts NULL for both.
    p_age_band: (v.age_band ?? null) as Enums<"age_band">,
    p_soum_slug: soumSlug as string,
  });
  if (error || !newId) {
    const msg = rpcError(error?.message);
    return error?.message?.includes("login_taken") ? { error: msg, fieldErrors: { login: msg } } : { error: msg };
  }
  const failed: string[] = [];
  for (const role of roles) {
    const { error: roleErr } = await supabase.rpc("admin_set_role", { p_user: newId, p_role: role, p_grant: true });
    if (roleErr) failed.push(ROLE_LABELS[role]);
  }
  revalidate("/admin/users");
  return {
    ok: true,
    message: failed.length ? `Бүртгэл үүслээ, гэхдээ эрх олгоход алдаа гарлаа: ${failed.join(", ")}.` : "Бүртгэл үүслээ.",
    secret: [
      { label: "Нэвтрэх нэр", value: phone ?? email },
      { label: "Түр нууц үг", value: password },
    ],
  };
}

export async function resetUserPassword(userId: string, email: string): Promise<ActionState> {
  const user = await checkStaff(SUPER);
  if (!user || !isUuid(userId) || typeof email !== "string") return DENIED;
  if (userId === user.id) return { error: "Өөрийн нууц үгийг «Нууц үг солих» хуудаснаас солино уу." };
  const supabase = await createClient();
  // Never trust the e-mail sent by the browser: confirm it belongs to this user id.
  const { data: matches, error: listErr } = await supabase.rpc("admin_list_users", { p_search: email, p_limit: 20, p_offset: 0 });
  if (listErr) return { error: rpcError(listErr.message) };
  const target = (matches ?? []).find((u) => u.id === userId);
  if (!target) return { error: "Хэрэглэгч олдсонгүй." };
  const phone = phoneFromMemberEmail(target.email);
  const password = phone ?? tempPassword();
  const { error } = await supabase.rpc("admin_reset_password", { p_user: userId, p_temp_password: password });
  if (error) return { error: rpcError(error.message) };
  revalidate("/admin/users");
  return {
    ok: true,
    message: "Нууц үг сэргээгдлээ. Хэрэглэгч бүх төхөөрөмжөөс гарсан бөгөөд дараагийн нэвтрэлтэд шинэ нууц үг тохируулна.",
    secret: [
      { label: "Нэвтрэх нэр", value: phone ?? target.email },
      { label: "Түр нууц үг", value: password },
    ],
  };
}

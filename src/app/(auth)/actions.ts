"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAnonClient } from "@/lib/supabase/anon";
import { serverEnv } from "@/lib/env";
import { loginIdToEmail, normalizePhone, passwordProblems, phoneFromMemberEmail, MEMBER_EMAIL_DOMAIN } from "@/lib/auth/login-id";
import { rateLimit } from "@/lib/security/rate-limit";
import { passesBotChecks } from "@/lib/security/bot";
import { safeNext } from "@/lib/safe-redirect";
import { isStaff, type AppRole } from "@/lib/auth/roles";

export type FormState = { error?: string; fieldErrors?: Record<string, string>; ok?: boolean; values?: Record<string, string> };

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const loginRaw = String(form.get("login") ?? "").slice(0, 120);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const next = safeNext(form.get("next"), "");
  const email = loginIdToEmail(loginRaw);
  if (!email || !password) return { error: "Утасны дугаар (эсвэл имэйл) болон нууц үгээ оруулна уу.", values: { login: loginRaw } };
  if (!(await rateLimit("login", 10, 600))) return { error: "Хэт олон оролдлого хийлээ. 10 минутын дараа дахин оролдоно уу.", values: { login: loginRaw } };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Нэвтрэх нэр эсвэл нууц үг буруу байна.", values: { login: loginRaw } };

  const [{ data: mustChange }, { data: roles }] = await Promise.all([
    supabase.rpc("password_change_required"),
    supabase.from("user_roles").select("role").eq("user_id", data.user.id),
  ]);
  if (mustChange === true) redirect(`/account/password?required=1${next ? `&next=${encodeURIComponent(next)}` : ""}`);
  const staff = isStaff((roles ?? []).map((r) => r.role as AppRole));
  redirect(next || (staff ? "/admin" : "/account"));
}

const RegisterSchema = z.object({
  display_name: z.string().trim().min(2, "Нэрээ оруулна уу.").max(60),
  login: z.string().trim().min(5, "Утасны дугаар эсвэл имэйлээ оруулна уу.").max(120),
  age_band: z.enum(["under_10", "10_12", "13_15", "16_18"], { message: "Насны бүлгээ сонгоно уу." }),
  soum: z.enum(["darkhan", "khongor", "orkhon", "sharyn-gol"], { message: "Сумаа сонгоно уу." }),
  password: z.string().max(200),
  password2: z.string().max(200),
  terms: z.literal("on", { message: "Нөхцөлийг зөвшөөрнө үү." }),
  guardian: z.string().optional(),
});

export async function register(_prev: FormState, form: FormData): Promise<FormState> {
  const raw = Object.fromEntries(["display_name", "login", "age_band", "soum", "password", "password2", "terms", "guardian"].map((k) => [k, String(form.get(k) ?? "") || undefined]));
  const values = { display_name: raw.display_name ?? "", login: raw.login ?? "", age_band: raw.age_band ?? "", soum: raw.soum ?? "" };
  if (!(await passesBotChecks(form))) return { error: "Баталгаажуулалт амжилтгүй. Хуудсаа шинэчлээд дахин оролдоно уу.", values };
  const parsed = RegisterSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values };
  }
  const v = parsed.data;
  const fieldErrors: Record<string, string> = {};
  const phone = normalizePhone(v.login);
  const email = phone ? `p${phone}@${MEMBER_EMAIL_DOMAIN}` : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.login) ? v.login.toLowerCase() : null;
  if (!email || email.endsWith("@darkhanchildrenscouncil.site")) fieldErrors.login = "Зөв утасны дугаар (8 орон) эсвэл имэйл оруулна уу.";
  const problems = passwordProblems(v.password, [phone ?? ""]);
  if (problems.length) fieldErrors.password = problems.join(" ");
  if (v.password !== v.password2) fieldErrors.password2 = "Нууц үг таарахгүй байна.";
  if ((v.age_band === "under_10" || v.age_band === "10_12" || v.age_band === "13_15") && v.guardian !== "on") fieldErrors.guardian = "16-аас доош насныхан эцэг эх, асран хамгаалагчийн зөвшөөрөлтэй бүртгүүлнэ.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  if (!(await rateLimit("register", 5, 3600))) return { error: "Хэт олон бүртгэл илгээгдлээ. Дараа дахин оролдоно уу.", values };

  const { error } = await createAnonClient().rpc("register_member", {
    p_secret: serverEnv().SUPABASE_RPC_SECRET,
    p_email: email!,
    p_password: v.password,
    p_display_name: v.display_name,
    p_age_band: v.age_band,
    p_soum_slug: v.soum,
  });
  if (error) {
    if (error.message.includes("login_taken")) return { fieldErrors: { login: "Энэ дугаар/имэйлээр бүртгэл аль хэдийн үүссэн байна. Нэвтэрч орно уу." }, values };
    return { error: "Бүртгэл үүсгэхэд алдаа гарлаа. Дахин оролдоно уу.", values };
  }
  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email: email!, password: v.password });
  redirect("/account?welcome=1");
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const password = String(form.get("password") ?? "").slice(0, 200);
  const password2 = String(form.get("password2") ?? "").slice(0, 200);
  const next = safeNext(form.get("next"), "");
  const email = (claims.claims.email as string | undefined) ?? "";
  const phone = phoneFromMemberEmail(email);
  const problems = passwordProblems(password, [phone ?? "", "admin"]);
  if (problems.length) return { fieldErrors: { password: problems.join(" ") } };
  if (password !== password2) return { fieldErrors: { password2: "Нууц үг таарахгүй байна." } };
  if (!(await rateLimit("pwchange", 10, 3600))) return { error: "Хэт олон оролдлого. Дараа дахин оролдоно уу." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (/same|different/i.test(error.message)) return { fieldErrors: { password: "Шинэ нууц үг хуучнаасаа өөр байх ёстой." } };
    if (/reauth|aal2|mfa/i.test(error.message)) return { error: "Нууц үг солихын тулд эхлээд хоёр шатлалт баталгаажуулалтаа хийнэ үү." };
    return { error: "Нууц үг солиход алдаа гарлаа. Дахин оролдоно уу." };
  }
  await supabase.rpc("complete_password_change");
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", claims.claims.sub);
  const staff = isStaff((roles ?? []).map((r) => r.role as AppRole));
  redirect(next || (staff ? "/admin" : "/account?password=changed"));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

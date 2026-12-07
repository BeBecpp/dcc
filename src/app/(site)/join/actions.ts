"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";
import { detectPii } from "@/lib/assistant/safety";
import { INTEREST_OPTIONS } from "@/lib/format";

export type JoinState = { error?: string; fieldErrors?: Record<string, string> };
export const CONSENT_VERSION = "2026-12-v1";

const Schema = z.object({
  display_name: z.string().trim().min(2, "Нэрээ бичнэ үү.").max(60),
  age_band: z.enum(["under_10", "10_12", "13_15", "16_18"], { message: "Насны бүлгээ сонгоно уу." }),
  soum: z.enum(["darkhan", "khongor", "orkhon", "sharyn-gol"], { message: "Сумаа сонгоно уу." }),
  school: z.string().trim().max(120).optional(),
  interests: z.array(z.enum(INTEREST_OPTIONS)).min(1, "Дор хаяж нэг сонирхол сонгоно уу.").max(8, "8-аас ихгүй сонгоно уу."),
  motivation: z.string().trim().min(20, "Хамгийн багадаа 20 тэмдэгт бичнэ үү.").max(2000),
  contact_method: z.enum(["account", "guardian_phone"]),
  contact_value: z.string().trim().max(120).optional(),
  guardian_consent: z.boolean(),
  truthful: z.literal(true, { message: "Мэдээллээ үнэн зөв гэдгийг баталгаажуулна уу." }),
});

export async function submitApplication(_prev: JoinState, form: FormData): Promise<JoinState> {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/join");
  if (user.mustChangePassword) redirect("/account/password?required=1&next=/join");
  const parsed = Schema.safeParse({
    display_name: form.get("display_name"),
    age_band: form.get("age_band"),
    soum: form.get("soum"),
    school: String(form.get("school") ?? "") || undefined,
    interests: form.getAll("interests").map(String),
    motivation: form.get("motivation"),
    contact_method: form.get("contact_method") === "guardian_phone" ? "guardian_phone" : "account",
    contact_value: String(form.get("contact_value") ?? "") || undefined,
    guardian_consent: form.get("guardian_consent") === "on",
    truthful: form.get("truthful") === "on",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors };
  }
  const v = parsed.data;
  const fieldErrors: Record<string, string> = {};
  if (v.age_band !== "16_18" && !v.guardian_consent) fieldErrors.guardian_consent = "16-аас доош насныханд эцэг эх, асран хамгаалагчийн зөвшөөрөл шаардлагатай.";
  if (v.contact_method === "guardian_phone" && !v.contact_value) fieldErrors.contact_value = "Асран хамгаалагчийн утасны дугаарыг бичнэ үү.";
  const pii = detectPii(v.motivation);
  if (pii) fieldErrors.motivation = `Энд ${pii} бүү бичээрэй.`;
  if (Object.keys(fieldErrors).length) return { fieldErrors };
  if (!(await rateLimit("join", 5, 3600))) return { error: "Хэт олон оролдлого. Дараа дахин оролдоно уу." };

  const supabase = await createClient();
  const [{ data: flag }, { data: soum }] = await Promise.all([
    supabase.from("feature_flags").select("enabled").eq("key", "membership_applications").maybeSingle(),
    supabase.from("soums").select("id").eq("slug", v.soum).single(),
  ]);
  if (!flag?.enabled) return { error: "Өргөдөл хүлээн авах одоогоор хаалттай байна." };
  if (!soum) return { error: "Сум олдсонгүй." };

  const { error } = await supabase.from("membership_applications").insert({
    user_id: user.id,
    soum_id: soum.id,
    display_name: v.display_name,
    age_band: v.age_band,
    school: v.school ?? null,
    interests: v.interests,
    motivation: v.motivation,
    contact_method: v.contact_method,
    contact_value: v.contact_method === "guardian_phone" ? v.contact_value ?? null : null,
    guardian_consent: v.guardian_consent,
    consent_version: CONSENT_VERSION,
  });
  if (error) {
    if (error.code === "23505") return { error: "Танд хянагдаж буй өргөдөл аль хэдийн байна. Төлөвийг өөрийн хуудаснаас харна уу." };
    return { error: "Өргөдөл илгээхэд алдаа гарлаа. Дахин оролдоно уу." };
  }
  // Keep the profile in step with what the applicant told us (minimal fields only).
  await supabase.from("profiles").update({ display_name: v.display_name, age_band: v.age_band, soum_id: soum.id }).eq("id", user.id);
  revalidatePath("/account");
  redirect("/account?applied=1");
}

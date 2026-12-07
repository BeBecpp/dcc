"use server";
import { z } from "zod";
import { createAnonClient } from "@/lib/supabase/anon";
import { serverEnv } from "@/lib/env";
import { clientBucket } from "@/lib/security/request";
import { passesBotChecks } from "@/lib/security/bot";
import { rateLimit } from "@/lib/security/rate-limit";
import { detectPii } from "@/lib/assistant/safety";

export type FeedbackState = { error?: string; fieldErrors?: Record<string, string>; code?: string; values?: Record<string, string> };
export type StatusState = { error?: string; result?: { status: string; public_response: string | null; created_at: string } | null; code?: string };

const Schema = z.object({
  category: z.enum(["idea", "event", "website", "council", "other"], { message: "Төрлөө сонгоно уу." }),
  message: z.string().trim().min(10, "Хамгийн багадаа 10 тэмдэгт бичнэ үү.").max(3000, "3000 тэмдэгтээс хэтрэхгүй."),
  soum: z.enum(["", "darkhan", "khongor", "orkhon", "sharyn-gol"]).optional(),
  contact_method: z.enum(["", "email", "phone"]).optional(),
  contact_value: z.string().trim().max(120).optional(),
});

export async function submitFeedback(_prev: FeedbackState, form: FormData): Promise<FeedbackState> {
  const raw = Object.fromEntries(["category", "message", "soum", "contact_method", "contact_value"].map((k) => [k, String(form.get(k) ?? "")]));
  if (!(await passesBotChecks(form))) return { error: "Баталгаажуулалт амжилтгүй. Хуудсаа шинэчлээд дахин оролдоно уу.", values: raw };
  const parsed = Schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors, values: raw };
  }
  const v = parsed.data;
  if (v.contact_method && !v.contact_value) return { fieldErrors: { contact_value: "Холбоо барих мэдээллээ бичнэ үү, эсвэл «Хариу хэрэггүй»-г сонгоно уу." }, values: raw };
  const pii = detectPii(v.message);
  if (pii) return { fieldErrors: { message: `Мессежид ${pii} бүү бичээрэй. Хариу авах бол доорх «Холбоо барих» хэсгийг ашиглана уу.` }, values: raw };
  if (!(await rateLimit("feedback-form", 8, 3600))) return { error: "Хэт олон удаа илгээлээ. Дараа дахин оролдоно уу.", values: raw };

  const { data, error } = await createAnonClient().rpc("submit_feedback", {
    p_secret: serverEnv().SUPABASE_RPC_SECRET,
    p_bucket: await clientBucket("feedback"),
    p_category: v.category,
    p_message: v.message,
    p_contact_method: v.contact_method || undefined,
    p_contact_value: v.contact_method ? v.contact_value : undefined,
    p_soum_slug: v.soum || undefined,
  });
  if (error || !data) {
    if (error?.message.includes("rate_limited")) return { error: "Хэт олон удаа илгээлээ. Нэг цагийн дараа дахин оролдоно уу.", values: raw };
    if (error?.message.includes("feature_disabled")) return { error: "Санал хүсэлт хүлээн авах түр хаалттай байна.", values: raw };
    return { error: "Илгээхэд алдаа гарлаа. Дахин оролдоно уу.", values: raw };
  }
  return { code: data };
}

export async function checkStatus(_prev: StatusState, form: FormData): Promise<StatusState> {
  const code = String(form.get("code") ?? "").trim().toUpperCase().replace(/\s/g, "");
  if (!/^[A-Z0-9]{12}$/.test(code)) return { error: "Мөрдөх код 12 тэмдэгттэй байна.", code };
  if (!(await rateLimit("feedback-status", 20, 600))) return { error: "Хэт олон оролдлого. Түр хүлээнэ үү.", code };
  const { data } = await createAnonClient().rpc("feedback_status", { p_code: code });
  return { result: data?.[0] ?? null, code };
}

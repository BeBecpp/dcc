"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/session";
import { getFlags } from "@/lib/data/public";
import { rateLimit } from "@/lib/security/rate-limit";

export type RegistrationState = {
  ok?: boolean;
  error?: string;
  message?: string;
  status?: "confirmed" | "waitlisted" | "cancelled";
};

const Input = z.object({
  eventId: z.uuid(),
  slug: z.string().regex(/^[a-z0-9-]{3,120}$/),
});

/** Database exceptions raised by register_for_event / cancel_event_registration. */
const DB_ERRORS: Record<string, string> = {
  registration_closed: "Энэ арга хэмжээний бүртгэл хаагдсан байна.",
  registration_not_open: "Бүртгэл хараахан нээгдээгүй байна. Нээгдэх хугацааг шалгаад дахин оролдоорой.",
  event_full: "Уучлаарай, суудал дүүрсэн байна.",
  event_not_found: "Арга хэмжээ олдсонгүй.",
  auth_required: "Бүртгүүлэхийн тулд эхлээд нэвтэрнэ үү.",
};

function mapDbError(message: string | undefined): string {
  const key = Object.keys(DB_ERRORS).find((k) => message?.includes(k));
  return key ? DB_ERRORS[key] : "Алдаа гарлаа. Хэсэг хугацааны дараа дахин оролдоно уу.";
}

async function guard(formData: FormData, requireFlag: boolean): Promise<{ error: string } | { eventId: string; slug: string }> {
  const parsed = Input.safeParse({ eventId: formData.get("eventId"), slug: formData.get("slug") });
  if (!parsed.success) return { error: "Хүсэлт буруу байна." };
  // Cancelling stays possible even if online registration is switched off later.
  if (requireFlag && (await getFlags()).event_registration !== true) return { error: "Онлайн бүртгэл одоогоор идэвхгүй байна." };
  const user = await getSessionUser();
  if (!user) return { error: DB_ERRORS.auth_required };
  if (user.mustChangePassword) return { error: "Эхлээд нууц үгээ шинэчилнэ үү." };
  if (!(await rateLimit("event-registration", 12, 600))) return { error: "Хэт олон оролдлого хийлээ. Хэдэн минутын дараа дахин оролдоорой." };
  return parsed.data;
}

export async function registerForEvent(_prev: RegistrationState, formData: FormData): Promise<RegistrationState> {
  const g = await guard(formData, true);
  if ("error" in g) return { error: g.error };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("register_for_event", { p_event: g.eventId });
  if (error) return { error: mapDbError(error.message) };
  revalidatePath(`/events/${g.slug}`);
  return data === "waitlisted"
    ? { ok: true, status: "waitlisted", message: "Суудал дүүрсэн тул таныг хүлээлгийн жагсаалтад нэмлээ. Суудал гармагц мэдэгдэнэ." }
    : { ok: true, status: "confirmed", message: "Амжилттай бүртгэгдлээ! Арга хэмжээн дээр уулзъя." };
}

export async function cancelEventRegistration(_prev: RegistrationState, formData: FormData): Promise<RegistrationState> {
  const g = await guard(formData, false);
  if ("error" in g) return { error: g.error };
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_event_registration", { p_event: g.eventId });
  if (error) return { error: mapDbError(error.message) };
  revalidatePath(`/events/${g.slug}`);
  return { ok: true, status: "cancelled", message: "Бүртгэлээ цуцаллаа. Дахин бүртгүүлэх боломжтой." };
}

/** Single entry point for the registration panel: dispatches on the submitted `intent`. */
export async function submitRegistration(prev: RegistrationState, formData: FormData): Promise<RegistrationState> {
  return formData.get("intent") === "cancel" ? cancelEventRegistration(prev, formData) : registerForEvent(prev, formData);
}

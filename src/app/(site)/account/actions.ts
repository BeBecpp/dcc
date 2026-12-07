"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/session";
import { detectPii } from "@/lib/assistant/safety";

export type ActionState = { error?: string; ok?: string };

async function me() {
  const user = await getSessionUser();
  if (!user || user.mustChangePassword) throw new Error("unauthorized");
  return { user, supabase: await createClient() };
}

const ProfileSchema = z.object({
  display_name: z.string().trim().min(2).max(60),
  age_band: z.enum(["under_10", "10_12", "13_15", "16_18"]),
  soum: z.enum(["", "darkhan", "khongor", "orkhon", "sharyn-gol"]),
});

export async function updateProfile(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { user, supabase } = await me();
  const p = ProfileSchema.safeParse({ display_name: form.get("display_name"), age_band: form.get("age_band"), soum: form.get("soum") ?? "" });
  if (!p.success) return { error: "Мэдээллээ шалгана уу (нэр 2–60 тэмдэгт)." };
  let soumId: string | null = null;
  if (p.data.soum) {
    const { data } = await supabase.from("soums").select("id").eq("slug", p.data.soum).single();
    soumId = data?.id ?? null;
  }
  const { error } = await supabase.from("profiles").update({ display_name: p.data.display_name, age_band: p.data.age_band, soum_id: soumId }).eq("id", user.id);
  if (error) return { error: "Хадгалахад алдаа гарлаа." };
  revalidatePath("/account");
  return { ok: "Хадгаллаа." };
}

export async function withdrawApplication(form: FormData) {
  const { user, supabase } = await me();
  const id = String(form.get("id") ?? "");
  await supabase.from("membership_applications").update({ status: "withdrawn" }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/account");
}

export async function answerInfoRequest(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { user, supabase } = await me();
  const id = String(form.get("id") ?? "");
  const motivation = String(form.get("motivation") ?? "").trim();
  if (motivation.length < 20 || motivation.length > 2000) return { error: "20–2000 тэмдэгт бичнэ үү." };
  const pii = detectPii(motivation);
  if (pii) return { error: `Энд ${pii} бүү бичээрэй.` };
  const { error } = await supabase.from("membership_applications").update({ motivation, status: "submitted" }).eq("id", id).eq("user_id", user.id).eq("status", "info_requested");
  if (error) return { error: "Илгээхэд алдаа гарлаа." };
  revalidatePath("/account");
  return { ok: "Илгээлээ. Баярлалаа!" };
}

export async function cancelRegistration(form: FormData) {
  const { supabase } = await me();
  const eventId = String(form.get("event_id") ?? "");
  await supabase.rpc("cancel_event_registration", { p_event: eventId });
  revalidatePath("/account");
}

export async function markAllRead() {
  const { user, supabase } = await me();
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", user.id).is("read_at", null);
  revalidatePath("/account");
}

export async function toggleDeletionRequest(form: FormData) {
  const { user, supabase } = await me();
  const request = form.get("request") === "1";
  await supabase.from("profiles").update({ deletion_requested_at: request ? new Date().toISOString() : null }).eq("id", user.id);
  revalidatePath("/account");
}

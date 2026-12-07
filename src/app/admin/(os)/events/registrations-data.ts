import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getDisplayNames } from "../../_lib/server";
import type { Enums } from "@/types/database";

export type RegistrationRow = { id: string; name: string | null; status: Enums<"registration_status">; created_at: string; cancelled_at: string | null };

/** Event + registrations visible to the caller under RLS (names only for roles that may read profiles). */
export async function loadRegistrations(eventId: string) {
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("id, title, slug, starts_at, capacity, waitlist_enabled, registration_enabled").eq("id", eventId).maybeSingle();
  if (!event) return null;
  const { data } = await supabase
    .from("event_registrations")
    .select("id, user_id, status, created_at, cancelled_at")
    .eq("event_id", eventId)
    .order("created_at", { ascending: true })
    .limit(5000);
  const regs = data ?? [];
  const names = await getDisplayNames(regs.map((r) => r.user_id), supabase);
  const rows: RegistrationRow[] = regs.map((r) => ({ id: r.id, name: names.get(r.user_id) ?? null, status: r.status, created_at: r.created_at, cancelled_at: r.cancelled_at }));
  return { event, rows };
}

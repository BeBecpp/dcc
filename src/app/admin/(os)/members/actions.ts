"use server";
import { checkStaff } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { NOT_SAVED, dbError, isUuid, revalidate } from "../../_lib/server";

/** memberships_update policy: super/council admins only. */
export async function setMembershipActive(id: string, active: boolean): Promise<ActionState> {
  const user = await checkStaff(["super_admin", "council_admin"]);
  if (!user || !isUuid(id) || typeof active !== "boolean") return DENIED;
  const supabase = await createClient();
  const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
  const { data, error } = await supabase.from("memberships").update({ active, ended_at: active ? null : today }).eq("id", id).select("id").maybeSingle();
  if (error) return dbError(error);
  if (!data) return NOT_SAVED;
  revalidate("/admin/members", "/admin");
  return { ok: true, message: active ? "Гишүүнчлэл идэвхжлээ." : "Гишүүнчлэлийг идэвхгүй болголоо." };
}

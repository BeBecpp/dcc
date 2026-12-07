import "server-only";
import type { Db } from "../../_lib/server";

/** Consents that are currently valid (not revoked, not expired) — selectable for images of children. */
export async function getValidConsents(supabase: Db) {
  const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
  const { data } = await supabase
    .from("publication_consents")
    .select("id, title, expires_at")
    .is("revoked_at", null)
    .or(`expires_at.is.null,expires_at.gte.${today}`)
    .order("obtained_at", { ascending: false })
    .limit(300);
  return (data ?? []).map((c) => ({ id: c.id, title: c.expires_at ? `${c.title} (${c.expires_at} хүртэл)` : c.title }));
}

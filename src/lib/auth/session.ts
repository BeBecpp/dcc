import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isStaff, hasAnyRole, type AppRole } from "./roles";

export type SessionUser = {
  id: string;
  email: string | null;
  aal: "aal1" | "aal2";
  roles: AppRole[];
  soumIds: string[];
  mustChangePassword: boolean;
};

/**
 * Returns the verified user for this request. Claims are verified with the
 * project's signing keys (getClaims); roles come from the database, never from
 * user-editable metadata.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const claims = data.claims;
  const [{ data: roleRows }, { data: scopeRows }, { data: mustChange }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", claims.sub),
    supabase.from("user_soum_scopes").select("soum_id").eq("user_id", claims.sub),
    supabase.rpc("password_change_required"),
  ]);
  return {
    id: claims.sub,
    email: (claims.email as string | undefined) ?? null,
    aal: claims.aal === "aal2" ? "aal2" : "aal1",
    roles: (roleRows ?? []).map((r) => r.role),
    soumIds: (scopeRows ?? []).map((r) => r.soum_id),
    mustChangePassword: mustChange === true,
  };
});

export async function requireUser(next = "/account") {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.mustChangePassword) redirect("/account/password?required=1");
  return user;
}

/**
 * Staff gate for admin pages and server actions: verified session, staff role,
 * no pending password change, and MFA (aal2). RLS enforces the same rules.
 */
export async function requireStaff(allowed?: readonly AppRole[], next = "/admin") {
  const user = await requireUser(next);
  if (!isStaff(user.roles)) redirect("/account?denied=1");
  if (allowed && !hasAnyRole(user.roles, allowed)) redirect("/admin?denied=1");
  if (user.aal !== "aal2") redirect(`/admin/mfa?next=${encodeURIComponent(next)}`);
  return user;
}

/** Same as requireStaff but returns null instead of redirecting (for actions/APIs). */
export async function checkStaff(allowed?: readonly AppRole[]) {
  const user = await getSessionUser();
  if (!user || user.mustChangePassword || user.aal !== "aal2" || !isStaff(user.roles)) return null;
  if (allowed && !hasAnyRole(user.roles, allowed)) return null;
  return user;
}

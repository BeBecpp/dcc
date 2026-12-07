import { requireStaff } from "@/lib/auth/session";
import { canAccessModule, ROLE_LABELS, STAFF_ROLES } from "@/lib/auth/roles";
import { phoneFromMemberEmail } from "@/lib/auth/login-id";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_NAV } from "../_lib/nav";

export default async function CouncilOsLayout({ children }: LayoutProps<"/admin">) {
  // Staff + no pending password change + MFA (aal2); non-staff → /account?denied=1.
  const user = await requireStaff();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  const login = phoneFromMemberEmail(user.email) ?? user.email ?? "";
  const items = ADMIN_NAV.filter((i) => canAccessModule(user.roles, i.module));
  const roleLabels = STAFF_ROLES.filter((r) => user.roles.includes(r)).map((r) => ROLE_LABELS[r]);
  return (
    <AdminShell items={items} user={{ name: profile?.display_name || login || "Ажилтан", login, roleLabels }}>
      {children}
    </AdminShell>
  );
}

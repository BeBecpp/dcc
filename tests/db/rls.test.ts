/**
 * Live RLS checks against the configured Supabase project using synthetic
 * accounts (`rls-test-*@example.invalid`). Skipped unless RUN_DB_TESTS=1.
 * Clean up afterwards with:
 *   delete from auth.users where email like 'rls-test-%@example.invalid';
 */
import { beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const SECRET = process.env.SUPABASE_RPC_SECRET!;
const run = process.env.RUN_DB_TESTS === "1" && URL && KEY && SECRET;

const fresh = () => createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

describe.skipIf(!run)("row-level security", () => {
  const anon = run ? fresh() : (null as unknown as SupabaseClient);
  let member: SupabaseClient;
  let other: SupabaseClient;
  let memberId = "";
  let otherId = "";

  beforeAll(async () => {
    const stamp = Date.now();
    for (const who of ["a", "b"]) {
      const email = `rls-test-${who}-${stamp}@example.invalid`;
      const { data, error } = await anon.rpc("register_member", { p_secret: SECRET, p_email: email, p_password: "RlsTest2026pass", p_display_name: `RLS ${who}`, p_age_band: "16_18", p_soum_slug: "darkhan" });
      expect(error).toBeNull();
      const c = fresh();
      await c.auth.signInWithPassword({ email, password: "RlsTest2026pass" });
      if (who === "a") { member = c; memberId = data as string; } else { other = c; otherId = data as string; }
    }
  });

  it("anon cannot read private tables", async () => {
    for (const t of ["profiles", "user_roles", "membership_applications", "feedback", "audit_logs", "memberships", "notifications", "restricted_concerns"]) {
      const { data } = await anon.from(t).select("*").limit(1);
      expect(data ?? []).toEqual([]);
    }
  });

  it("anon cannot call privileged RPCs", async () => {
    expect((await anon.rpc("admin_list_users", {})).error).not.toBeNull();
    expect((await anon.rpc("register_member", { p_secret: "wrong", p_email: "x@example.invalid", p_password: "x", p_display_name: "x", p_age_band: "16_18", p_soum_slug: "darkhan" })).error).not.toBeNull();
    expect((await anon.rpc("submit_feedback", { p_secret: "wrong", p_bucket: "t", p_category: "idea", p_message: "hello world!" })).error).not.toBeNull();
  });

  it("a member sees only their own profile", async () => {
    const { data } = await member.from("profiles").select("id");
    expect((data ?? []).map((r) => r.id)).toEqual([memberId]);
    const { data: peek } = await member.from("profiles").select("id").eq("id", otherId);
    expect(peek ?? []).toEqual([]);
  });

  it("a member cannot grant themselves roles", async () => {
    const { error } = await member.from("user_roles").insert({ user_id: memberId, role: "super_admin" });
    expect(error).not.toBeNull();
    expect((await member.rpc("admin_set_role", { p_user: memberId, p_role: "super_admin", p_grant: true })).error).not.toBeNull();
    const { data } = await member.from("user_roles").select("role").eq("user_id", memberId);
    expect((data ?? []).map((r) => r.role)).toEqual(["member"]);
  });

  it("a member cannot approve their own application", async () => {
    const { data: soum } = await member.from("soums").select("id").eq("slug", "darkhan").single();
    const { data: app, error } = await member.from("membership_applications").insert({
      user_id: memberId, soum_id: soum!.id, display_name: "RLS a", age_band: "16_18", interests: ["Спорт"],
      motivation: "Synthetic RLS test application text.", contact_method: "account", guardian_consent: true, consent_version: "test",
    }).select("id").single();
    expect(error).toBeNull();
    const upd = await member.from("membership_applications").update({ status: "approved" }).eq("id", app!.id);
    expect(upd.error).not.toBeNull();
    const { data: mine } = await member.from("memberships").select("id").eq("user_id", memberId);
    expect(mine ?? []).toEqual([]);
    // The other member cannot see it.
    const { data: peek } = await other.from("membership_applications").select("id").eq("id", app!.id);
    expect(peek ?? []).toEqual([]);
  });

  it("a member cannot write published content", async () => {
    const { error } = await member.from("news_posts").insert({ title: "x", slug: `rls-${Date.now()}`, body_html: "<p>x</p>", status: "published", publish_at: new Date().toISOString() });
    expect(error).not.toBeNull();
    const flag = await member.from("feature_flags").update({ enabled: true }).eq("key", "safeguarding_reporting").select();
    expect(flag.data ?? []).toEqual([]);
  });
});

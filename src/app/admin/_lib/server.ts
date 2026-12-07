import "server-only";
import { revalidatePath } from "next/cache";
import type { PostgrestError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { hasAnyRole } from "@/lib/auth/roles";
import type { SessionUser } from "@/lib/auth/session";
import type { ActionState } from "./types";

export type Db = Awaited<ReturnType<typeof createClient>>;

/** Maps database/RLS errors to safe Mongolian messages (never echoes raw SQL errors). */
export function dbError(error: PostgrestError | { code?: string; message?: string } | null | undefined, fallback = "Хадгалахад алдаа гарлаа. Дахин оролдоно уу."): ActionState {
  const code = error?.code ?? "";
  const msg = error?.message ?? "";
  if (code === "42501" || /row-level security|forbidden|permission denied/i.test(msg)) {
    return { error: "Энэ үйлдлийг хийх эрх танд алга. (Өгөгдлийн сангийн хамгаалалт татгалзлаа.)" };
  }
  if (code === "23505") {
    if (/slug/i.test(msg)) return { error: "Энэ slug аль хэдийн ашиглагдсан байна.", fieldErrors: { slug: "Өөр slug сонгоно уу." } };
    return { error: "Ийм бичлэг аль хэдийн байна." };
  }
  if (code === "23514") return { error: "Оруулсан утга өгөгдлийн сангийн шаардлага хангахгүй байна. Талбаруудаа шалгана уу." };
  if (code === "23503") return { error: "Холбогдох бичлэг олдсонгүй эсвэл өөр газар ашиглагдаж байна." };
  if (code === "22P02") return { error: "Утгын хэлбэр буруу байна." };
  return { error: fallback };
}

export const NOT_SAVED: ActionState = { error: "Бичлэг олдсонгүй эсвэл засах эрх танд алга." };

/** Mirrors private.can_publish(soum) for the UI; RLS stays the real gate. */
export function canPublish(user: SessionUser, soumId: string | null | undefined): boolean {
  if (hasAnyRole(user.roles, ["super_admin", "council_admin"])) return true;
  return user.roles.includes("soum_admin") && !!soumId && user.soumIds.includes(soumId);
}

/** Mirrors private.can_manage_content(soum). */
export function canManageContent(user: SessionUser, soumId: string | null | undefined): boolean {
  if (hasAnyRole(user.roles, ["super_admin", "council_admin", "editor"])) return true;
  return user.roles.includes("soum_admin") && !!soumId && user.soumIds.includes(soumId);
}

/** Soums a user may assign content to (soum admins: only their scope; others: all + aimag-level). */
export function allowedSoums<T extends { id: string }>(user: SessionUser, soums: T[]): { soums: T[]; allowAimag: boolean } {
  if (hasAnyRole(user.roles, ["super_admin", "council_admin", "editor"])) return { soums, allowAimag: true };
  return { soums: soums.filter((s) => user.soumIds.includes(s.id)), allowAimag: false };
}

export async function getSoumOptions(db?: Db) {
  const supabase = db ?? (await createClient());
  const { data } = await supabase.from("soums").select("id, slug, name").order("sort_order");
  return data ?? [];
}

export async function getMediaOptions(db?: Db) {
  const supabase = db ?? (await createClient());
  const { data } = await supabase.from("media_assets").select("id, path, alt").order("created_at", { ascending: false }).limit(300);
  return data ?? [];
}

/** Display names for user ids. Only roles allowed by profiles RLS see them; others get an empty map. */
export async function getDisplayNames(ids: (string | null | undefined)[], db?: Db): Promise<Map<string, string>> {
  const unique = Array.from(new Set(ids.filter((x): x is string => !!x)));
  if (!unique.length) return new Map();
  const supabase = db ?? (await createClient());
  const map = new Map<string, string>();
  for (let i = 0; i < unique.length; i += 200) {
    const { data } = await supabase.from("profiles").select("id, display_name").in("id", unique.slice(i, i + 200));
    for (const p of data ?? []) if (p.display_name) map.set(p.id, p.display_name);
  }
  return map;
}

/** Revalidates public pages after a content mutation (and the admin path itself). */
export function revalidate(...paths: (string | null | undefined)[]) {
  for (const p of paths) if (p) revalidatePath(p);
}

export function isUuid(v: unknown): v is string {
  return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

/** Start of the current month in Asia/Ulaanbaatar (UTC+8, no DST), as ISO. */
export function startOfMonthUB(now = new Date()): string {
  const ub = new Date(now.getTime() + 8 * 3600_000);
  return new Date(Date.UTC(ub.getUTCFullYear(), ub.getUTCMonth(), 1) - 8 * 3600_000).toISOString();
}

type PubStatus = "draft" | "in_review" | "scheduled" | "published" | "archived";

/**
 * Applies the publishing workflow rules before writing. Only roles allowed by
 * private.can_publish may publish/schedule (RLS enforces the same).
 */
export function resolvePublication(
  user: SessionUser,
  soumId: string | null,
  status: PubStatus,
  publishAt: string | null,
  existingPublishAt?: string | null,
): { status: PubStatus; publish_at: string | null; state?: undefined } | { state: ActionState } {
  if (status !== "published" && status !== "scheduled") return { status, publish_at: publishAt };
  if (!canPublish(user, soumId)) {
    return { state: { error: "Нийтлэх эрх танд алга. Төлөвийг «Хянуулахаар илгээх» болгож хадгална уу — админ хянаад нийтэлнэ.", fieldErrors: { status: "Нийтлэх эрхгүй." } } };
  }
  const now = Date.now();
  if (status === "scheduled") {
    if (!publishAt || new Date(publishAt).getTime() <= now) {
      return { state: { error: "Товлосон огноо ирээдүйд байх ёстой.", fieldErrors: { publish_at: "Ирээдүйн огноо оруулна уу." } } };
    }
    return { status, publish_at: publishAt };
  }
  const at = publishAt ?? existingPublishAt ?? new Date(now).toISOString();
  return { status: new Date(at).getTime() > now ? "scheduled" : "published", publish_at: at };
}

/** Status options the current user may choose in an editor. */
export function statusOptions(user: SessionUser, soumId: string | null | undefined, isNew: boolean, publishScope: "soum" | "global" = "soum"): PubStatus[] {
  const publisher = publishScope === "global" ? hasAnyRole(user.roles, ["super_admin", "council_admin"]) : canPublish(user, soumId) || (isNew && user.roles.includes("soum_admin") && user.soumIds.length > 0);
  const base: PubStatus[] = ["draft", "in_review"];
  if (publisher) base.push("published", "scheduled");
  if (!isNew) base.push("archived");
  return base;
}

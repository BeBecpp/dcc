import type { Enums } from "@/types/database";

export type AppRole = Enums<"app_role">;

export const STAFF_ROLES: readonly AppRole[] = [
  "super_admin",
  "council_admin",
  "soum_admin",
  "editor",
  "membership_reviewer",
  "safeguarding_officer",
] as const;

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Супер админ",
  council_admin: "Зөвлөлийн админ",
  soum_admin: "Сумын админ",
  editor: "Редактор",
  membership_reviewer: "Гишүүнчлэл хянагч",
  safeguarding_officer: "Хүүхэд хамгааллын ажилтан",
  member: "Гишүүн",
};

export const ROLE_DESCRIPTIONS: Record<AppRole, string> = {
  super_admin: "Бүх тохиргоо, эрх олгох. Хүүхэд хамгааллын хэргийг автоматаар харахгүй.",
  council_admin: "Агуулга нийтлэх, санал хүсэлт, гишүүнчлэл, тохиргоо.",
  soum_admin: "Зөвхөн хариуцсан сумын агуулга, бүртгэл.",
  editor: "Мэдээ, арга хэмжээ, төслийн ноорог бэлтгэх. Хувийн өргөдөл харахгүй.",
  membership_reviewer: "Гишүүнчлэлийн өргөдөл хянах.",
  safeguarding_officer: "Хязгаарлагдмал хүүхэд хамгааллын ажлын талбар.",
  member: "Бүртгэлтэй хэрэглэгч.",
};

export type Module =
  | "dashboard" | "news" | "media" | "events" | "registrations" | "applications" | "members"
  | "projects" | "opportunities" | "councils" | "feedback" | "safeguarding" | "knowledge"
  | "announcements" | "resources" | "partners" | "settings" | "users" | "audit" | "health" | "consents" | "content";

/** UI-level module visibility. Security is enforced by RLS + server checks, not this map. */
export const MODULE_ACCESS: Record<Module, readonly AppRole[]> = {
  dashboard: STAFF_ROLES,
  content: ["super_admin", "council_admin"],
  news: ["super_admin", "council_admin", "soum_admin", "editor"],
  media: ["super_admin", "council_admin", "soum_admin", "editor"],
  events: ["super_admin", "council_admin", "soum_admin", "editor"],
  registrations: ["super_admin", "council_admin", "soum_admin"],
  applications: ["super_admin", "council_admin", "membership_reviewer", "soum_admin"],
  members: ["super_admin", "council_admin", "membership_reviewer", "soum_admin"],
  projects: ["super_admin", "council_admin", "soum_admin", "editor"],
  opportunities: ["super_admin", "council_admin", "soum_admin", "editor"],
  councils: ["super_admin", "council_admin", "soum_admin"],
  feedback: ["super_admin", "council_admin", "soum_admin"],
  safeguarding: ["safeguarding_officer"],
  knowledge: ["super_admin", "council_admin", "editor"],
  announcements: ["super_admin", "council_admin"],
  resources: ["super_admin", "council_admin", "editor"],
  partners: ["super_admin", "council_admin"],
  consents: ["super_admin", "council_admin"],
  settings: ["super_admin", "council_admin"],
  users: ["super_admin"],
  audit: ["super_admin", "council_admin"],
  health: ["super_admin", "council_admin"],
};

export function hasAnyRole(userRoles: readonly AppRole[], allowed: readonly AppRole[]) {
  return userRoles.some((r) => allowed.includes(r));
}

export function canAccessModule(userRoles: readonly AppRole[], module: Module) {
  return hasAnyRole(userRoles, MODULE_ACCESS[module]);
}

export function isStaff(userRoles: readonly AppRole[]) {
  return hasAnyRole(userRoles, STAFF_ROLES);
}

/** Roles a super admin may grant through the UI. `member` is implicit. */
export const GRANTABLE_ROLES: readonly AppRole[] = STAFF_ROLES;

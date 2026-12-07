import type { Module } from "@/lib/auth/roles";

export type NavItem = { module: Module; href: string; label: string; group: string; keywords?: string };

/** Council OS navigation. Visibility is filtered with canAccessModule; RLS remains the real gate. */
export const ADMIN_NAV: NavItem[] = [
  { module: "dashboard", href: "/admin", label: "Хянах самбар", group: "Ерөнхий", keywords: "dashboard нүүр самбар" },
  { module: "content", href: "/admin/content", label: "Сайтын агуулга", group: "Агуулга", keywords: "content агуулга бидний тухай нүүр текст лого" },
  { module: "news", href: "/admin/news", label: "Мэдээ", group: "Агуулга", keywords: "news мэдээ нийтлэл" },
  { module: "events", href: "/admin/events", label: "Арга хэмжээ", group: "Агуулга", keywords: "events арга хэмжээ" },
  { module: "projects", href: "/admin/projects", label: "Төслүүд", group: "Агуулга", keywords: "projects төсөл санаачилга" },
  { module: "opportunities", href: "/admin/opportunities", label: "Боломжууд", group: "Агуулга", keywords: "opportunities боломж сайн дурын" },
  { module: "resources", href: "/admin/resources", label: "Материал", group: "Агуулга", keywords: "resources материал файл тайлан" },
  { module: "announcements", href: "/admin/announcements", label: "Зарлал", group: "Агуулга", keywords: "announcements зарлал мэдэгдэл" },
  { module: "partners", href: "/admin/partners", label: "Хамтрагчид", group: "Агуулга", keywords: "partners хамтрагч" },
  { module: "councils", href: "/admin/councils", label: "Сумын зөвлөлүүд", group: "Агуулга", keywords: "councils soums сум зөвлөл" },
  { module: "media", href: "/admin/media", label: "Медиа сан", group: "Медиа", keywords: "media зураг медиа" },
  { module: "consents", href: "/admin/consents", label: "Зөвшөөрлүүд", group: "Медиа", keywords: "consents зөвшөөрөл" },
  { module: "applications", href: "/admin/applications", label: "Гишүүнчлэлийн өргөдөл", group: "Оролцоо", keywords: "applications өргөдөл гишүүнчлэл" },
  { module: "members", href: "/admin/members", label: "Гишүүд", group: "Оролцоо", keywords: "members гишүүд" },
  { module: "registrations", href: "/admin/registrations", label: "Бүртгэлүүд", group: "Оролцоо", keywords: "registrations бүртгэл" },
  { module: "feedback", href: "/admin/feedback", label: "Санал хүсэлт", group: "Оролцоо", keywords: "feedback санал хүсэлт" },
  { module: "knowledge", href: "/admin/knowledge", label: "AI мэдлэгийн сан", group: "Туслах", keywords: "knowledge ai туслах мэдлэг" },
  { module: "safeguarding", href: "/admin/safeguarding", label: "Хүүхэд хамгаалал", group: "Хамгаалал", keywords: "safeguarding хамгаалал" },
  { module: "users", href: "/admin/users", label: "Хэрэглэгч, эрх", group: "Систем", keywords: "users хэрэглэгч эрх роль" },
  { module: "settings", href: "/admin/settings", label: "Тохиргоо", group: "Систем", keywords: "settings тохиргоо flags" },
  { module: "audit", href: "/admin/audit", label: "Аудитын бүртгэл", group: "Систем", keywords: "audit аудит лог" },
];

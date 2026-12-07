import type { Enums } from "@/types/database";

/** Action-oriented labels for the status select in editors. */
export const STATUS_ACTION_LABELS: Record<Enums<"publication_status">, string> = {
  draft: "Ноорог",
  in_review: "Хянуулахаар илгээх",
  published: "Нийтлэх",
  scheduled: "Товлож нийтлэх",
  archived: "Архивлах",
};

export const RESOURCE_CATEGORY_LABELS = {
  general: "Ерөнхий",
  guide: "Гарын авлага",
  policy: "Бодлого, журам",
  report: "Тайлан",
  template: "Загвар, маягт",
} as const;

export const CONSENT_SOURCE_LABELS = {
  guardian: "Эцэг эх, асран хамгаалагч",
  participant_adult: "Насанд хүрсэн оролцогч өөрөө",
  school: "Сургууль",
  organization: "Байгууллага",
} as const;

export const CONCERN_TYPE_LABELS: Record<string, string> = {
  safety: "Аюулгүй байдал",
  bullying: "Дээрэлхэлт",
  online: "Цахим орчин",
  wellbeing: "Сэтгэл санаа, сайн сайхан",
  other: "Бусад",
};

export const CONCERN_STATUS_LABELS: Record<Enums<"concern_status">, string> = {
  new: "Шинэ",
  acknowledged: "Хүлээн авсан",
  referred: "Шилжүүлсэн",
  closed: "Хаасан",
};

export const CONTACT_METHOD_LABELS: Record<string, string> = {
  account: "Бүртгэлээр дамжуулан",
  email: "Имэйл",
  guardian_phone: "Асран хамгаалагчийн утас",
  phone: "Утас",
};

export const AUDIT_ENTITY_LABELS: Record<string, string> = {
  news_posts: "Мэдээ",
  news_categories: "Мэдээний ангилал",
  events: "Арга хэмжээ",
  event_registrations: "Арга хэмжээний бүртгэл",
  projects: "Төсөл",
  opportunities: "Боломж",
  resources: "Материал",
  announcements: "Зарлал",
  partners: "Хамтрагч",
  soums: "Сумын зөвлөл",
  media_assets: "Медиа",
  publication_consents: "Нийтлэх зөвшөөрөл",
  membership_applications: "Гишүүнчлэлийн өргөдөл",
  memberships: "Гишүүнчлэл",
  feedback: "Санал хүсэлт",
  restricted_concerns: "Хамгааллын мэдээлэл",
  concern_access_grants: "Хамгааллын хандалт",
  ai_public_knowledge: "AI мэдлэг",
  site_settings: "Сайтын тохиргоо",
  feature_flags: "Функцийн тохиргоо",
  user_roles: "Хэрэглэгчийн эрх",
  user_soum_scopes: "Сумын хамрах хүрээ",
  user: "Хэрэглэгч",
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  insert: "Үүсгэсэн",
  update: "Зассан",
  delete: "Устгасан",
  password_reset: "Нууц үг сэргээсэн",
};

export const APPLICATION_TONE = { submitted: "blue", under_review: "orange", info_requested: "purple", approved: "green", declined: "red", withdrawn: "neutral" } as const;

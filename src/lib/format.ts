const TZ = "Asia/Ulaanbaatar";

function parts(d: Date) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day), hh: p.hour === "24" ? "00" : p.hour, mm: p.minute };
}

/** "2026 оны 12-р сарын 7" */
export function formatDate(input: string | Date | null | undefined): string {
  if (!input) return "";
  const { y, m, d } = parts(new Date(input));
  return `${y} оны ${m}-р сарын ${d}`;
}

/** "12-р сарын 7, 14:30" */
export function formatDateTime(input: string | Date | null | undefined): string {
  if (!input) return "";
  const { m, d, hh, mm } = parts(new Date(input));
  return `${m}-р сарын ${d}, ${hh}:${mm}`;
}

export function formatShort(input: string | Date | null | undefined): { day: string; month: string } {
  if (!input) return { day: "", month: "" };
  const { m, d } = parts(new Date(input));
  return { day: String(d), month: `${m}-р сар` };
}

export function isPast(input: string | null | undefined) {
  return !!input && new Date(input).getTime() < Date.now();
}

/** Converts an ISO string to the value of a datetime-local input in Mongolia time. */
export function toLocalInput(input: string | null | undefined): string {
  if (!input) return "";
  const { y, m, d, hh, mm } = parts(new Date(input));
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}T${hh}:${mm}`;
}

/** Parses a datetime-local value entered in Mongolia time (UTC+8, no DST). */
export function fromLocalInput(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(`${value}:00+08:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "i", к: "k", л: "l", м: "m",
    н: "n", о: "o", ө: "u", п: "p", р: "r", с: "s", т: "t", у: "u", ү: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh",
    щ: "sh", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return input
    .toLowerCase()
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const AGE_BAND_LABELS = {
  under_10: "10-аас доош",
  "10_12": "10–12 нас",
  "13_15": "13–15 нас",
  "16_18": "16–18 нас",
} as const;

export const STATUS_LABELS = {
  draft: "Ноорог",
  in_review: "Хянагдаж буй",
  scheduled: "Товлосон",
  published: "Нийтэлсэн",
  archived: "Архивласан",
} as const;

export const APPLICATION_STATUS_LABELS = {
  submitted: "Илгээсэн",
  under_review: "Хянаж байна",
  info_requested: "Нэмэлт мэдээлэл хэрэгтэй",
  approved: "Зөвшөөрсөн",
  declined: "Татгалзсан",
  withdrawn: "Буцаасан",
} as const;

export const REGISTRATION_STATUS_LABELS = {
  confirmed: "Баталгаажсан",
  waitlisted: "Хүлээлгийн жагсаалтад",
  cancelled: "Цуцалсан",
} as const;

export const FEEDBACK_STATUS_LABELS = {
  received: "Хүлээн авсан",
  in_review: "Хянаж байна",
  responded: "Хариулсан",
  closed: "Хаасан",
} as const;

export const OPPORTUNITY_KIND_LABELS = {
  volunteer: "Сайн дурын ажил",
  project_call: "Төслийн дуудлага",
  membership_campaign: "Гишүүн элсэлт",
  event_role: "Арга хэмжээний үүрэг",
  other: "Бусад",
} as const;

export const FEEDBACK_CATEGORIES = {
  idea: "Санаа, санал",
  event: "Арга хэмжээ",
  website: "Вэбсайт",
  council: "Зөвлөлийн үйл ажиллагаа",
  other: "Бусад",
} as const;

export const INTEREST_OPTIONS = [
  "Хүүхдийн эрх", "Боловсрол", "Байгаль орчин", "Спорт", "Урлаг, соёл", "Технологи",
  "Эрүүл мэнд", "Сайн дурын ажил", "Хэвлэл мэдээлэл", "Манлайлал",
] as const;

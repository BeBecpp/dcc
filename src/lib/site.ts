export const SITE = {
  name: "Дархан-Уул аймгийн Хүүхдийн Зөвлөл",
  shortName: "ДУА Хүүхдийн Зөвлөл",
  /** Label under the home-screen icon (iOS shows about 12 characters). */
  appName: "Дархан-Уул ХЗ",
  slogan: "Тэгш оролцоо — Хязгааргүй боломж",
  headline: "Чиний дуу хоолой. Бидний ирээдүй.",
  description:
    "Дархан-Уул аймгийн хүүхдүүд мэдээлэл авах, үзэл бодлоо илэрхийлэх, шийдвэр гаргах үйл явцад оролцох нэгдсэн цахим орон зай.",
  domain: "darkhanchildrencouncil.site",
} as const;

/** Verified emergency numbers (see docs/research.md). Rendered without AI. */
export const EMERGENCY = {
  child: { number: "108", label: "Хүүхдийн тусламжийн утас", note: "24 цаг, үнэ төлбөргүй, 0–18 насны хүүхдэд" },
  police: { number: "102", label: "Цагдаа, яаралтай тусламж", note: "Амь нас, аюулгүй байдалд шууд аюул учирвал" },
} as const;

export const MAIN_NAV = [
  { href: "/about", label: "Бидний тухай" },
  { href: "/councils", label: "Сумын зөвлөлүүд" },
  { href: "/news", label: "Мэдээ" },
  { href: "/events", label: "Арга хэмжээ" },
  { href: "/opportunities", label: "Боломжууд" },
  { href: "/projects", label: "Төслүүд" },
] as const;

export const FOOTER_NAV = [
  {
    title: "Зөвлөл",
    links: [
      { href: "/about", label: "Бидний тухай" },
      { href: "/councils", label: "Сумын зөвлөлүүд" },
      { href: "/projects", label: "Төсөл, санаачилга" },
      { href: "/transparency", label: "Ил тод байдал" },
    ],
  },
  {
    title: "Оролцох",
    links: [
      { href: "/join", label: "Гишүүн болох" },
      { href: "/events", label: "Арга хэмжээ" },
      { href: "/opportunities", label: "Боломжууд" },
      { href: "/feedback", label: "Санал хүсэлт" },
    ],
  },
  {
    title: "Тусламж",
    links: [
      { href: "/help", label: "Тусламж, дэмжлэг" },
      { href: "/resources", label: "Материал" },
      { href: "/contact", label: "Холбоо барих" },
      { href: "/privacy", label: "Нууцлалын бодлого" },
      { href: "/terms", label: "Үйлчилгээний нөхцөл" },
    ],
  },
] as const;

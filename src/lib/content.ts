/**
 * Editable site copy. Every field has a default (the original wording); a value
 * saved in `site_settings` under the same key overrides it. Admins edit these in
 * Council OS → «Сайтын агуулга». Shared by the public site and the admin form,
 * so it must stay free of secrets and server-only imports.
 */
export type ContentKind = "text" | "textarea" | "rich";

export type ContentField = {
  key: string;
  label: string;
  kind: ContentKind;
  max: number;
  default: string;
  hint?: string;
};

export type ContentGroup = {
  id: string;
  title: string;
  description: string;
  /** Public paths to revalidate after a save. */
  paths: string[];
  fields: readonly ContentField[];
};

const f = (key: string, label: string, kind: ContentKind, max: number, def: string, hint?: string): ContentField => ({ key, label, kind, max, default: def, hint });

export const CONTENT_GROUPS: readonly ContentGroup[] = [
  {
    id: "org",
    title: "Байгууллага",
    description: "Сайт даяар харагдах нэр, уриа, товч танилцуулга.",
    paths: ["/", "/about", "/contact"],
    fields: [
      f("org.name", "Байгууллагын нэр", "text", 120, "Дархан-Уул аймгийн Хүүхдийн Зөвлөл"),
      f("org.slogan", "Уриа (текст)", "text", 120, "Тэгш оролцоо — Хязгааргүй боломж", "Сайт дээр албан ёсны уриа зураг харагдана. Энэ текстийг хайлтын систем, дэлгэц уншигч ашиглана."),
      f("org.description", "Товч танилцуулга", "textarea", 320, "Дархан-Уул аймгийн хүүхдүүд мэдээлэл авах, үзэл бодлоо илэрхийлэх, шийдвэр гаргах үйл явцад оролцох нэгдсэн цахим орон зай.", "Нүүр хуудасны гол текст."),
    ],
  },
  {
    id: "home",
    title: "Нүүр хуудас",
    description: "Нүүр хуудасны хэсгүүдийн гарчиг, текст.",
    paths: ["/"],
    fields: [
      f("home.hero_badge", "Дээд талын шошго", "text", 80, "Дархан-Уул аймгийн Хүүхдийн Зөвлөл"),
      f("home.hero_cta_primary", "Гол товчны текст", "text", 40, "Гишүүн болох"),
      f("home.hero_cta_secondary", "Хоёрдах товчны текст", "text", 40, "Сумын зөвлөлүүд"),
      f("home.actions_title", "«Оролцох» хэсгийн гарчиг", "text", 80, "Чи юу хийж чадах вэ?"),
      f("home.actions_intro", "«Оролцох» хэсгийн тайлбар", "textarea", 300, "Хүүхэд бүр өөрт хамаатай асуудлаар үзэл бодлоо илэрхийлэх эрхтэй. Эндээс эхлээрэй."),
      f("home.stats_title", "Статистик хэсгийн гарчиг", "text", 80, "Дөрвөн сум. Нэг зөвлөл."),
      f("home.stats_intro", "Статистик хэсгийн тайлбар", "textarea", 300, "Сум бүрт Хүүхдийн зөвлөл ажиллаж, аймгийн зөвлөлтэй хамтран хүүхдийн дуу хоолойг шийдвэр гаргагчдад хүргэдэг."),
      f("home.photos_intro", "Зургийн хэсгийн тайлбар", "text", 200, "Зөвлөлийн гишүүдийн оролцсон арга хэмжээ, хурал, цуглаанаас."),
      f("home.join_title", "Нэгдэх хэсгийн гарчиг", "text", 80, "Гурван алхмаар нэгдээрэй"),
      f("home.quote", "Ишлэл (улбар шар хэсэг)", "textarea", 400, "“Хүүхэд өөрт нь хамаатай бүх асуудлаар үзэл бодлоо чөлөөтэй илэрхийлэх эрхтэй бөгөөд түүний үзэл бодлыг анхааралтай авч үзнэ.”"),
      f("home.quote_source", "Ишлэлийн эх сурвалж", "text", 160, "НҮБ-ын Хүүхдийн эрхийн тухай конвенц, 12 дугаар зүйлийн агуулгаас"),
      f("home.help_text", "Тусламжийн хэсгийн текст", "textarea", 300, "Хэрэв чи эсвэл өөр хүүхэд аюулд орсон бол шууд залгаарай. Энэ вэбсайт яаралтай тусламжийн үйлчилгээ биш."),
    ],
  },
  {
    id: "about",
    title: "Бидний тухай",
    description: "«Бидний тухай» хуудасны текст.",
    paths: ["/about"],
    fields: [
      f("about.hero_title", "Гарчиг", "text", 100, "Хүүхэд бүрийн дуу хоолой чухал."),
      f("about.hero_intro", "Танилцуулга", "textarea", 500, "Дархан-Уул аймгийн Хүүхдийн Зөвлөл нь хүүхдүүд өөрт хамаатай асуудлаар мэдээлэл авч, санал бодлоо илэрхийлж, шийдвэр гаргах үйл явцад оролцох орон зай юм."),
      f("about.what_title", "«Хүүхдийн зөвлөл гэж юу вэ?» гарчиг", "text", 100, "Хүүхдийн зөвлөл гэж юу вэ?"),
      f("about.what_body", "«Хүүхдийн зөвлөл гэж юу вэ?» текст", "rich", 6000, "<p>Хүүхдийн зөвлөл бол хүүхдүүд сайн дурын үндсэн дээр нэгдэж, өөрсдөд нь хамаатай асуудлыг хэлэлцэж, санал бодлоо шийдвэр гаргагчдад хүргэдэг хүүхдийн оролцооны байгууллага юм.</p><p>Энд хүүхдүүд хоорондоо суралцаж, манлайлах ур чадвар эзэмшиж, сургууль, сум, аймагтаа эерэг өөрчлөлт хийх санаачилга гаргадаг.</p>"),
      f("about.mission", "Бидний зорилго (заавал биш)", "rich", 6000, "", "Хоосон бол энэ хэсэг харагдахгүй. Зөвхөн зөвлөлийн батлагдсан зорилго, үйл ажиллагааг бичнэ."),
      f("about.law_quote", "Хуулийн ишлэл", "textarea", 500, "“…хүүхэд өөрт хамаарах асуудлаар шийдвэр гаргах, үнэлэлт, дүгнэлт өгөхөд оролцох, үзэл бодол, саналаа илэрхийлэх…”"),
      f("about.law_source", "Хуулийн ишлэлийн эх сурвалж", "text", 160, "Хүүхдийн эрхийн тухай хууль (2016), 8 дугаар зүйлийн 8.1.2"),
      f("about.note", "Тайлбар хайрцаг", "textarea", 500, "«Хүүхдийн зөвлөл» бол хүүхдүүдийн өөрсдийн нэгдэл. Харин «Хүүхдийн төлөө зөвлөл» нь Ерөнхий сайд, Засаг дарга нараар ахлуулдаг насанд хүрэгчдийн зөвлөл юм."),
      f("about.slogan_body", "Уриа хэсгийн текст", "textarea", 400, "Хүүхэд бүр — хаана амьдардаг, хэн байхаас үл хамааран — оролцох ижил боломжтой байх ёстой. Тэгш оролцоо хүүхэд бүрт хязгааргүй боломжийг нээнэ."),
      f("about.structure_intro", "Бүтцийн хэсгийн тайлбар", "text", 200, "Аймгийн Хүүхдийн Зөвлөл болон дөрвөн сумын зөвлөл хамтран ажиллана."),
    ],
  },
  {
    id: "footer",
    title: "Хөл хэсэг",
    description: "Хуудас бүрийн доод хэсэг.",
    paths: ["/"],
    fields: [
      f("footer.tagline", "Товч текст (заавал биш)", "textarea", 240, "", "Хоосон бол харагдахгүй."),
    ],
  },
];

export const CONTENT_FIELDS: ReadonlyMap<string, ContentField> = new Map(CONTENT_GROUPS.flatMap((g) => g.fields.map((x) => [x.key, x] as const)));

/** Reads a content value from a settings map, falling back to the default. */
export function contentValue(settings: Record<string, unknown>, key: string): string {
  const v = settings[key];
  if (typeof v === "string" && v.trim()) return v;
  return CONTENT_FIELDS.get(key)?.default ?? "";
}

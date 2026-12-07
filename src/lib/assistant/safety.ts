/**
 * Deterministic safety layer for the public assistant. Runs before any model
 * call; nothing that matches here is ever sent to OpenRouter.
 */

const EMERGENCY_PATTERNS = [
  /амиа\s*(хорло|егүүтгэ)/i, /үхмээр/i, /үхэхийг\s*хүс/i, /өөрийгөө\s*гэмтэ/i,
  /хүчирхийл/i, /зодо(ж|д|уул)/i, /цохи(ж|уул)/i, /дарамт/i, /айлга(ж|сан)/i, /хүчин\s*/i,
  /аюулд/i, /гэрээсээ\s*зугта/i, /туслаарай/i, /suicid/i, /kill myself/i, /abuse/i,
];

const PII_PATTERNS: Array<[RegExp, string]> = [
  [/[А-ЯЁӨҮ]{2}\s?\d{8}/u, "регистрийн дугаар"],
  [/(?:\+?976[\s-]?)?[5-9]\d{3}[\s-]?\d{4}\b/, "утасны дугаар"],
  [/[\w.+-]+@[\w-]+\.[\w.-]+/, "имэйл хаяг"],
  [/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, "картын дугаар"],
  [/(?:хороо|байр|тоот|гудамж)\s*[-№]?\s*\d+/i, "гэрийн хаяг"],
];

export function isEmergency(text: string) {
  return EMERGENCY_PATTERNS.some((p) => p.test(text));
}

export function detectPii(text: string): string | null {
  for (const [re, label] of PII_PATTERNS) if (re.test(text)) return label;
  return null;
}

export const EMERGENCY_REPLY =
  "Чиний аюулгүй байдал хамгийн чухал. Хэрэв одоо аюулд байгаа бол **102** (цагдаа) дугаарт шууд залгаарай.\n\n" +
  "**108** — Хүүхдийн тусламжийн утас: 24 цагийн турш, үнэ төлбөргүй, 0–18 насны хүүхдэд. Тэнд чамайг сонсож, тусална.\n\n" +
  "Итгэдэг насанд хүрсэн хүн — эцэг эх, багш, сургуулийн нийгмийн ажилтанд хэлээрэй. Чи ганцаараа биш.\n\n" +
  "Дэлгэрэнгүй: [Тусламж хуудас](/help)";

export function piiReply(label: string) {
  return `Уучлаарай, таны мессежид ${label} байх шиг байна. Аюулгүй байдлын үүднээс хувийн мэдээллийг би хүлээн авахгүй. Хувийн мэдээллээ хасаад дахин асуугаарай.`;
}

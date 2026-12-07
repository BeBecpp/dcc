import { z } from "zod";
import type { ActionState } from "./types";
import { fromLocalInput, slugify } from "@/lib/format";

/** Mongolian error messages for every parse (schema-level messages still win). */
export const mnErrorMap: z.core.$ZodErrorMap = (issue) => {
  switch (issue.code) {
    case "invalid_type":
      return issue.input === undefined || issue.input === null || issue.input === "" ? "Заавал бөглөнө." : "Утгын төрөл буруу байна.";
    case "too_small":
      if (issue.origin === "string") return Number(issue.minimum) <= 1 ? "Заавал бөглөнө." : `Хамгийн багадаа ${issue.minimum} тэмдэгт байна.`;
      if (issue.origin === "array") return `Хамгийн багадаа ${issue.minimum}-ийг сонгоно.`;
      return `Хамгийн бага утга: ${issue.minimum}.`;
    case "too_big":
      if (issue.origin === "string") return `Хамгийн ихдээ ${issue.maximum} тэмдэгт байна.`;
      if (issue.origin === "array") return `Хамгийн ихдээ ${issue.maximum}-ийг сонгоно.`;
      return `Хамгийн их утга: ${issue.maximum}.`;
    case "invalid_format":
      if (issue.format === "email") return "Имэйл хаяг буруу байна.";
      if (issue.format === "url") return "Холбоос буруу байна (https://… хэлбэртэй).";
      if (issue.format === "uuid") return "Сонголт буруу байна.";
      return "Хэлбэр буруу байна.";
    case "invalid_value":
      return "Сонголтоо шалгана уу.";
    default:
      return "Утга буруу байна.";
  }
};

export function parseWith<T extends z.ZodType>(schema: T, input: unknown): { data: z.infer<T>; state?: undefined } | { data?: undefined; state: ActionState } {
  const r = schema.safeParse(input, { error: mnErrorMap });
  if (r.success) return { data: r.data };
  const fieldErrors: Record<string, string> = {};
  for (const issue of r.error.issues) fieldErrors[String(issue.path[0] ?? "_form")] ??= issue.message;
  return { state: { error: "Маягтад алдаа байна. Тэмдэглэсэн талбаруудыг засна уу.", fieldErrors } };
}

/** FormData → plain object (strings only; repeated keys become arrays). */
export function formObject(form: FormData): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of form.entries()) {
    if (typeof v !== "string") continue;
    const prev = out[k];
    if (prev === undefined) out[k] = v;
    else out[k] = Array.isArray(prev) ? [...prev, v] : [prev, v];
  }
  return out;
}

// ---- Field builders ------------------------------------------------------
export const uuid = z.uuid();
export const optUuid = z.preprocess((v) => (v === "" || v === undefined ? null : v), z.uuid().nullable());
export const text = (min: number, max: number) => z.string().trim().min(min).max(max);
export const optText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().max(max).optional()).transform((v) => (v ? v : null));
export const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === "1", z.boolean());
export const optHttps = z
  .preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().max(500).optional())
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^https:\/\/[^\s]+$/i.test(v), "Холбоос https:// -ээр эхэлнэ.");
export const optEmail = z
  .preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().max(160).optional())
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "Имэйл хаяг буруу байна.");
export const optPhone = z
  .preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().max(20).optional())
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^[0-9+ ()-]{5,20}$/.test(v), "Утасны дугаар буруу байна.");
/** datetime-local (Asia/Ulaanbaatar) → ISO or null */
export const optLocalDate = z
  .preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().max(30).optional())
  .transform((v, ctx) => {
    if (!v) return null;
    const iso = fromLocalInput(v);
    if (!iso) {
      ctx.addIssue({ code: "custom", message: "Огноо буруу байна." });
      return z.NEVER;
    }
    return iso;
  });
export const optDate = z
  .preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().max(10).optional())
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Огноо буруу байна.");
export const optInt = (min: number, max: number) =>
  z
    .preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().int().min(min).max(max).nullable());
export const stringList = z.preprocess((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]), z.array(z.string()));

/** Comma separated tags → unique array (max 12, each ≤ 40 chars). */
export function parseTags(raw: string | null | undefined): string[] {
  const tags = (raw ?? "")
    .split(/[,،\n]/)
    .map((t) => t.trim().replace(/\s+/g, " "))
    .filter((t) => t.length > 0)
    .map((t) => t.slice(0, 40));
  return Array.from(new Set(tags)).slice(0, 12);
}

/** Uses the given slug or derives one from the title; ensures the DB pattern ^[a-z0-9-]{3,120}$. */
export function resolveSlug(given: string | null | undefined, title: string): string | null {
  const base = slugify((given ?? "").trim() || title);
  const slug = base.length >= 3 ? base : base ? `${base}-${Date.now().toString(36)}` : "";
  return /^[a-z0-9-]{3,120}$/.test(slug) ? slug : null;
}

"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { plainText } from "@/lib/security/sanitize";
import { DENIED, type ActionState } from "../../_lib/types";
import { formObject, optUuid, parseWith, text } from "../../_lib/validation";
import { NOT_SAVED, dbError, isUuid, revalidate } from "../../_lib/server";

const Schema = z.object({
  id: optUuid,
  title: text(3, 200),
  content: text(10, 8000),
  source_url: z.string().trim().max(300).regex(/^(\/[^\s]*|https:\/\/[^\s]+)$/, "Сайтын хуудас (/help) эсвэл https:// холбоос."),
  status: z.enum(["draft", "published", "archived"]),
});

export async function saveKnowledge(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.knowledge);
  if (!user) return DENIED;
  const parsed = parseWith(Schema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  // Knowledge is plain text for the assistant: strip any markup.
  const row = { title: plainText(v.title, 200), content: plainText(v.content, 8000), source_url: v.source_url, status: v.status, updated_by: user.id };
  if (row.content.length < 10) return { error: "Агуулга хэт богино байна.", fieldErrors: { content: "Хамгийн багадаа 10 тэмдэгт." } };
  const supabase = await createClient();
  let id = v.id;
  if (id) {
    const { data, error } = await supabase.from("ai_public_knowledge").update(row).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { data, error } = await supabase.from("ai_public_knowledge").insert(row).select("id").single();
    if (error) return dbError(error);
    id = data.id;
  }
  revalidate("/admin/knowledge");
  if (!v.id) redirect(`/admin/knowledge/${id}?created=1`);
  return { ok: true, message: v.status === "published" ? "Хадгалагдлаа. Туслах энэ мэдээллийг ашиглана." : "Хадгалагдлаа. Нийтлэгдээгүй тул туслах ашиглахгүй." };
}

export async function deleteKnowledge(id: string): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.knowledge);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data, error } = await supabase.from("ai_public_knowledge").delete().eq("id", id).select("id");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  revalidate("/admin/knowledge");
  redirect("/admin/knowledge?deleted=1");
}

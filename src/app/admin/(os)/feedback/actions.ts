"use server";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { formObject, optText, parseWith, uuid } from "../../_lib/validation";
import { NOT_SAVED, dbError, revalidate } from "../../_lib/server";

const Schema = z.object({
  id: uuid,
  status: z.enum(["received", "in_review", "responded", "closed"]),
  internal_note: optText(2000),
  public_response: optText(2000),
});

export async function saveFeedback(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.feedback);
  if (!user) return DENIED;
  const parsed = parseWith(Schema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  if (v.status === "responded" && !v.public_response) {
    return { error: "«Хариулсан» төлөвт шилжүүлэхийн өмнө нийтэд харагдах хариуг бичнэ үү.", fieldErrors: { public_response: "Заавал бөглөнө." } };
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("feedback")
    .update({ status: v.status, internal_note: v.internal_note, public_response: v.public_response, handled_by: user.id })
    .eq("id", v.id)
    .select("id")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return NOT_SAVED;
  revalidate("/admin/feedback", `/admin/feedback/${v.id}`, "/admin");
  return { ok: true, message: "Санал хүсэлт шинэчлэгдлээ." };
}

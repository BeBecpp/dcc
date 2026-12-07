"use server";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { formObject, optText, parseWith, text, uuid } from "../../_lib/validation";
import { NOT_SAVED, dbError, revalidate } from "../../_lib/server";

/** Only these roles may change applications or write review notes (applications_update / review_notes_rw policies). */
const REVIEWERS = ["super_admin", "council_admin", "membership_reviewer"] as const;

const TransitionSchema = z.object({
  id: uuid,
  status: z.enum(["under_review", "info_requested", "approved", "declined"]),
  applicant_message: optText(1000),
});

const STATUS_DONE: Record<string, string> = {
  under_review: "Өргөдлийг хянаж буй төлөвт шилжүүллээ.",
  info_requested: "Өргөдөл гаргагчаас нэмэлт мэдээлэл хүслээ. Мэдэгдэл илгээгдлээ.",
  approved: "Өргөдөл зөвшөөрөгдлөө. Гишүүнчлэл автоматаар үүсч, мэдэгдэл илгээгдлээ.",
  declined: "Өргөдлийг татгалзлаа. Мэдэгдэл илгээгдлээ.",
};

export async function transitionApplication(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(REVIEWERS);
  if (!user) return DENIED;
  const parsed = parseWith(TransitionSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  if (v.status === "info_requested" && !v.applicant_message) {
    return { error: "Ямар мэдээлэл хэрэгтэйг өргөдөл гаргагчид бичнэ үү.", fieldErrors: { applicant_message: "Заавал бөглөнө." } };
  }
  const supabase = await createClient();
  const { data: current } = await supabase.from("membership_applications").select("status").eq("id", v.id).maybeSingle();
  if (!current) return NOT_SAVED;
  if (["approved", "declined", "withdrawn"].includes(current.status) && v.status !== "under_review") {
    return { error: "Шийдвэрлэгдсэн эсвэл буцаагдсан өргөдлийг эхлээд «Хянаж байна» төлөвт оруулна уу." };
  }
  const { data, error } = await supabase
    .from("membership_applications")
    .update({ status: v.status, applicant_message: v.applicant_message })
    .eq("id", v.id)
    .select("id")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return NOT_SAVED;
  revalidate("/admin/applications", `/admin/applications/${v.id}`, "/admin/members", "/admin");
  return { ok: true, message: STATUS_DONE[v.status] };
}

const NoteSchema = z.object({ id: uuid, note: text(1, 2000) });

export async function addReviewNote(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(REVIEWERS);
  if (!user) return DENIED;
  const parsed = parseWith(NoteSchema, formObject(form));
  if (parsed.state) return parsed.state;
  const supabase = await createClient();
  const { error } = await supabase.from("membership_review_notes").insert({ application_id: parsed.data.id, note: parsed.data.note, author_id: user.id });
  if (error) return dbError(error);
  revalidate(`/admin/applications/${parsed.data.id}`);
  return { ok: true, message: "Дотоод тэмдэглэл нэмэгдлээ." };
}

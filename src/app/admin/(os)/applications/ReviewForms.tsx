"use client";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { useToastAction } from "@/components/admin/useToastAction";
import { APPLICATION_STATUS_LABELS } from "@/lib/format";
import { addReviewNote, transitionApplication } from "./actions";

export function TransitionForm({ id, status, applicantMessage }: { id: string; status: keyof typeof APPLICATION_STATUS_LABELS; applicantMessage: string | null }) {
  const [state, dispatch, pending] = useToastAction(transitionApplication);
  const e = state.fieldErrors ?? {};
  const options = (["under_review", "info_requested", "approved", "declined"] as const).filter((s) => s !== status);
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <Field label="Шинэ төлөв" htmlFor="status" error={e.status}>
        <Select id="status" name="status" defaultValue={options[0]}>
          {options.map((s) => <option key={s} value={s}>{APPLICATION_STATUS_LABELS[s]}</option>)}
        </Select>
      </Field>
      <Field label="Өргөдөл гаргагчид харагдах зурвас" htmlFor="applicant_message" error={e.applicant_message} hint="«Нэмэлт мэдээлэл хэрэгтэй» үед заавал. Энгийн, эелдэг үгээр бичнэ. Дотоод тэмдэглэлийг энд бүү бичээрэй.">
        <Textarea id="applicant_message" name="applicant_message" defaultValue={applicantMessage ?? ""} maxLength={1000} className="min-h-24" />
      </Field>
      <SaveButton pending={pending} className="w-full">Төлөв өөрчлөх</SaveButton>
    </AdminForm>
  );
}

export function NoteForm({ id }: { id: string }) {
  const [state, dispatch, pending] = useToastAction(addReviewNote);
  return (
    <AdminForm key={state.nonce ?? 0} dispatch={dispatch} state={state} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <Field label="Шинэ тэмдэглэл" htmlFor="note" error={state.fieldErrors?.note} hint="Зөвхөн хянагчид харна. Өргөдөл гаргагчид хэзээ ч харагдахгүй.">
        <Textarea id="note" name="note" maxLength={2000} className="min-h-20" required />
      </Field>
      <SaveButton pending={pending} variant="secondary" size="sm">Тэмдэглэл нэмэх</SaveButton>
    </AdminForm>
  );
}

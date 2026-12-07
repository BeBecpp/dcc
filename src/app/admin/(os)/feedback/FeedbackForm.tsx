"use client";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { useToastAction } from "@/components/admin/useToastAction";
import { FEEDBACK_STATUS_LABELS } from "@/lib/format";
import { saveFeedback } from "./actions";

export function FeedbackForm({ id, status, internalNote, publicResponse }: { id: string; status: keyof typeof FEEDBACK_STATUS_LABELS; internalNote: string | null; publicResponse: string | null }) {
  const [state, dispatch, pending] = useToastAction(saveFeedback);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <Field label="Төлөв" htmlFor="status" error={e.status}>
        <Select id="status" name="status" defaultValue={status}>
          {Object.entries(FEEDBACK_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </Select>
      </Field>
      <Field label="Нийтэд харагдах хариу" htmlFor="public_response" error={e.public_response} hint="Илгээгч мөрдөх кодоороо энэ хариуг харна. Хувийн мэдээлэл бүү бичээрэй.">
        <Textarea id="public_response" name="public_response" defaultValue={publicResponse ?? ""} maxLength={2000} />
      </Field>
      <Field label="Дотоод тэмдэглэл" htmlFor="internal_note" error={e.internal_note} hint="Зөвхөн ажилтнууд харна.">
        <Textarea id="internal_note" name="internal_note" defaultValue={internalNote ?? ""} maxLength={2000} className="min-h-24" />
      </Field>
      <SaveButton pending={pending} className="w-full" />
    </AdminForm>
  );
}

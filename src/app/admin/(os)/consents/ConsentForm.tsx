"use client";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { useToastAction } from "@/components/admin/useToastAction";
import { CONSENT_SOURCE_LABELS } from "../../_lib/labels";
import { saveConsent } from "./actions";

export type ConsentValues = { id?: string; title: string; scope: string; obtained_from: string; document_reference: string | null; obtained_at: string | null; expires_at: string | null; revoked_at: string | null };

export function ConsentForm({ values }: { values: ConsentValues }) {
  const [state, dispatch, pending] = useToastAction(saveConsent);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-5">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <Field label="Нэр" htmlFor="title" required error={e.title} hint="Жишээ: «2026 оны зуны чуулганы гэрэл зураг — 7А ангийн асран хамгаалагчид». Хүүхдийн нэр бүү бичээрэй.">
        <Input id="title" name="title" defaultValue={values.title} maxLength={200} required />
      </Field>
      <Field label="Хамрах хүрээ" htmlFor="scope" required error={e.scope} hint="Ямар зураг, ямар сувагт (вэбсайт, сошиал), ямар хугацаанд ашиглахыг зөвшөөрсөн.">
        <Textarea id="scope" name="scope" defaultValue={values.scope} maxLength={2000} required />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Хэнээс авсан" htmlFor="obtained_from" error={e.obtained_from}>
          <Select id="obtained_from" name="obtained_from" defaultValue={values.obtained_from}>
            {Object.entries(CONSENT_SOURCE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Баримтын дугаар / байршил" htmlFor="document_reference" error={e.document_reference} hint="Цаасан маягтын дугаар, хавтасны байршил.">
          <Input id="document_reference" name="document_reference" defaultValue={values.document_reference ?? ""} maxLength={200} />
        </Field>
        <Field label="Авсан огноо" htmlFor="obtained_at" required error={e.obtained_at}>
          <Input id="obtained_at" name="obtained_at" type="date" defaultValue={values.obtained_at ?? ""} required />
        </Field>
        <Field label="Дуусах огноо" htmlFor="expires_at" error={e.expires_at} hint="Хоосон бол хугацаагүй.">
          <Input id="expires_at" name="expires_at" type="date" defaultValue={values.expires_at ?? ""} />
        </Field>
      </div>
      <label className="flex items-start gap-2 rounded-2xl bg-red/5 p-3 text-sm font-semibold text-red-ink">
        <input type="checkbox" name="revoked" defaultChecked={!!values.revoked_at} className="mt-0.5 size-4 accent-red" />
        Зөвшөөрлийг цуцалсан (асран хамгаалагч буцааж авсан). Холбогдох зургууд олон нийтэд харагдахгүй болно.
      </label>
      <SaveButton pending={pending} />
    </AdminForm>
  );
}

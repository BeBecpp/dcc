"use client";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { RowsEditor } from "@/components/admin/RowsEditor";
import { useToastAction } from "@/components/admin/useToastAction";
import { saveAimagStats, saveOrgSettings } from "./actions";

export function OrgSettingsForm({ values }: { values: { contact_email: string; contact_phone: string; facebook_url: string; address: string } }) {
  const [state, dispatch, pending] = useToastAction(saveOrgSettings);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Имэйл" htmlFor="contact_email" error={e.contact_email}>
          <Input id="contact_email" name="contact_email" type="email" defaultValue={values.contact_email} maxLength={160} />
        </Field>
        <Field label="Утас" htmlFor="contact_phone" error={e.contact_phone}>
          <Input id="contact_phone" name="contact_phone" defaultValue={values.contact_phone} maxLength={20} />
        </Field>
        <Field label="Facebook хуудас" htmlFor="facebook_url" error={e.facebook_url} className="sm:col-span-2">
          <Input id="facebook_url" name="facebook_url" type="url" defaultValue={values.facebook_url} maxLength={500} placeholder="https://www.facebook.com/…" />
        </Field>
        <Field label="Хаяг" htmlFor="address" error={e.address} className="sm:col-span-2">
          <Textarea id="address" name="address" defaultValue={values.address} maxLength={300} className="min-h-20" />
        </Field>
      </div>
      <p className="text-xs text-ink-3">Хоосон үлдээсэн талбар сайтад харагдахгүй. Зөвхөн байгууллагын албан ёсны мэдээлэл оруулна.</p>
      <SaveButton pending={pending} />
    </AdminForm>
  );
}

export function AimagStatsForm({ initial }: { initial: Record<string, string>[] }) {
  const [state, dispatch, pending] = useToastAction(saveAimagStats);
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-4">
      <RowsEditor
        name="stats"
        label="Нүүр хуудасны аймгийн статистик"
        hint="Зөвхөн албан ёсны эх сурвалжтай тоо (жишээ: 1212.mn). Эхний мөрийн эх сурвалж доор нь харагдана. 6 хүртэл."
        fields={[{ key: "label", label: "Нэр", maxLength: 60 }, { key: "value", label: "Утга", maxLength: 40 }, { key: "source", label: "Эх сурвалж", maxLength: 160 }]}
        initial={initial}
        max={6}
      />
      {state.fieldErrors?.stats && <p className="text-sm text-red-ink" role="alert">{state.fieldErrors.stats}</p>}
      <SaveButton pending={pending} />
    </AdminForm>
  );
}

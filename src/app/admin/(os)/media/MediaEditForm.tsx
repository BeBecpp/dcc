"use client";
import { useState } from "react";
import { Field, Input, Select } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { useToastAction } from "@/components/admin/useToastAction";
import { updateMediaAsset } from "./actions";

export function MediaEditForm({ values, consents }: { values: { id: string; alt: string; credit: string | null; contains_children: boolean; consent_id: string | null }; consents: { id: string; title: string }[] }) {
  const [state, dispatch, pending] = useToastAction(updateMediaAsset);
  const [children, setChildren] = useState(values.contains_children);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-4">
      <input type="hidden" name="id" value={values.id} />
      <Field label="Тайлбар текст (alt)" htmlFor="alt" required error={e.alt}>
        <Input id="alt" name="alt" defaultValue={values.alt} maxLength={300} required />
      </Field>
      <Field label="Зохиогч / эх сурвалж" htmlFor="credit" error={e.credit}>
        <Input id="credit" name="credit" defaultValue={values.credit ?? ""} maxLength={160} />
      </Field>
      <label className="flex items-start gap-2 text-sm font-semibold text-ink">
        <input type="checkbox" name="contains_children" checked={children} onChange={(ev) => setChildren(ev.target.checked)} className="mt-0.5 size-4 accent-blue" />
        Зурагт хүүхэд таних боломжтойгоор харагдаж байна
      </label>
      {children && (
        <Field label="Нийтлэх зөвшөөрөл" htmlFor="consent_id" required error={e.consent_id}>
          <Select id="consent_id" name="consent_id" defaultValue={values.consent_id ?? ""}>
            <option value="">— Сонгох —</option>
            {consents.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
        </Field>
      )}
      <SaveButton pending={pending} />
    </AdminForm>
  );
}

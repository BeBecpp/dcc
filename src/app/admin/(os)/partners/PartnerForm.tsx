"use client";
import { Field, Input } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { MediaPicker, type MediaOption } from "@/components/admin/MediaPicker";
import { useToastAction } from "@/components/admin/useToastAction";
import { savePartner } from "./actions";

export type PartnerValues = { id?: string; name: string; url: string | null; logo_path: string | null; approved: boolean; sort_order: number };

export function PartnerForm({ values, media }: { values: PartnerValues; media: MediaOption[] }) {
  const [state, dispatch, pending] = useToastAction(savePartner);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm key={values.id ? "edit" : `new-${state.nonce ?? 0}`} dispatch={dispatch} state={state} className="space-y-4">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <Field label="Байгууллагын нэр" htmlFor="name" required error={e.name}>
        <Input id="name" name="name" defaultValue={values.name} maxLength={160} required />
      </Field>
      <Field label="Вэбсайт" htmlFor="url" error={e.url} hint="https://…">
        <Input id="url" name="url" type="url" defaultValue={values.url ?? ""} maxLength={500} />
      </Field>
      <Field label="Эрэмбэ" htmlFor="sort_order" error={e.sort_order} hint="Бага тоо түрүүлж харагдана.">
        <Input id="sort_order" name="sort_order" type="number" min={-999} max={999} defaultValue={values.sort_order} />
      </Field>
      <MediaPicker name="logo_path" valueField="path" options={media} initial={values.logo_path} label="Лого (медиа сангаас)" />
      <label className="flex items-center gap-2 text-sm font-semibold text-ink">
        <input type="checkbox" name="approved" defaultChecked={values.approved} className="size-4 accent-blue" />
        Хамтын ажиллагаа баталгаажсан — сайтад харуулах
      </label>
      <p className="text-xs text-ink-3">Зөвхөн албан ёсоор хамтран ажиллаж буй, зөвшөөрөл өгсөн байгууллагыг харуулна.</p>
      <SaveButton pending={pending}>{values.id ? "Хадгалах" : "Хамтрагч нэмэх"}</SaveButton>
    </AdminForm>
  );
}

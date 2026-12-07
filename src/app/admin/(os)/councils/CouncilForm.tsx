"use client";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { RowsEditor } from "@/components/admin/RowsEditor";
import { useToastAction } from "@/components/admin/useToastAction";
import { Card } from "@/components/admin/ui";
import { saveCouncil } from "./actions";

export type CouncilValues = {
  id: string; council_name: string; intro: string | null; leadership: Record<string, string>[]; stats: Record<string, string>[];
  public_email: string | null; public_phone: string | null; facebook_url: string | null; content_verified: boolean;
};

export function CouncilForm({ values }: { values: CouncilValues }) {
  const [state, dispatch, pending] = useToastAction(saveCouncil);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state}>
      <input type="hidden" name="id" value={values.id} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="space-y-5">
              <Field label="Зөвлөлийн нэр" htmlFor="council_name" required error={e.council_name}>
                <Input id="council_name" name="council_name" defaultValue={values.council_name} maxLength={120} required />
              </Field>
              <Field label="Танилцуулга" htmlFor="intro" error={e.intro} hint="Энгийн текст. Зөвхөн баталгаатай мэдээлэл бичнэ.">
                <Textarea id="intro" name="intro" defaultValue={values.intro ?? ""} maxLength={4000} className="min-h-40" />
              </Field>
            </div>
          </Card>
          <Card>
            <RowsEditor
              name="leadership"
              label="Удирдлага (насанд хүрэгчид)"
              hint="Зөвхөн зөвшөөрөл өгсөн, насанд хүрсэн зохицуулагч, удирдлагын нэрийг оруулна. Хүүхэд гишүүдийн нэрийг хэзээ ч бүү оруулаарай."
              fields={[{ key: "role", label: "Албан тушаал", placeholder: "Жишээ: Зохицуулагч", maxLength: 80 }, { key: "name", label: "Нэр", maxLength: 80 }]}
              initial={values.leadership}
              addLabel="Удирдлага нэмэх"
              max={20}
            />
            {e.leadership && <p className="mt-2 text-sm text-red-ink" role="alert">{e.leadership}</p>}
          </Card>
          <Card>
            <RowsEditor
              name="stats"
              label="Статистик"
              hint="Зөвхөн эх сурвалжтай, баталгаатай нэгтгэсэн тоо. Жишээ: «Хүн ам» — «12 345» — «1212.mn, 2025»."
              fields={[{ key: "label", label: "Нэр", maxLength: 60 }, { key: "value", label: "Утга", maxLength: 40 }, { key: "source", label: "Эх сурвалж", maxLength: 160 }]}
              initial={values.stats}
              addLabel="Статистик нэмэх"
              max={12}
            />
            {e.stats && <p className="mt-2 text-sm text-red-ink" role="alert">{e.stats}</p>}
          </Card>
        </div>
        <aside className="space-y-6">
          <Card title="Нийтийн холбоо барих">
            <div className="space-y-4">
              <Field label="Имэйл" htmlFor="public_email" error={e.public_email}>
                <Input id="public_email" name="public_email" type="email" defaultValue={values.public_email ?? ""} maxLength={160} />
              </Field>
              <Field label="Утас" htmlFor="public_phone" error={e.public_phone}>
                <Input id="public_phone" name="public_phone" defaultValue={values.public_phone ?? ""} maxLength={20} />
              </Field>
              <Field label="Facebook хуудас" htmlFor="facebook_url" error={e.facebook_url}>
                <Input id="facebook_url" name="facebook_url" type="url" defaultValue={values.facebook_url ?? ""} maxLength={500} />
              </Field>
              <p className="text-xs text-ink-3">Зөвхөн байгууллагын албан ёсны холбоо барих мэдээлэл. Хүүхдийн хувийн утас, имэйл бүү оруулаарай.</p>
            </div>
          </Card>
          <Card title="Баталгаажуулалт">
            <label className="flex items-start gap-2 text-sm font-semibold text-ink">
              <input type="checkbox" name="content_verified" defaultChecked={values.content_verified} className="mt-0.5 size-4 accent-blue" />
              Энэ хуудасны мэдээллийг зөвлөл шалгаж баталгаажуулсан
            </label>
            <SaveButton pending={pending} className="mt-5 w-full" />
          </Card>
        </aside>
      </div>
    </AdminForm>
  );
}

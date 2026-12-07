"use client";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { PublishFields, SoumSelect } from "@/components/admin/PublishFields";
import { useToastAction } from "@/components/admin/useToastAction";
import { Card } from "@/components/admin/ui";
import { AGE_BAND_LABELS, OPPORTUNITY_KIND_LABELS, toLocalInput } from "@/lib/format";
import type { Enums } from "@/types/database";
import { saveOpportunity } from "./actions";

export type OpportunityFormValues = {
  id?: string; title: string; slug: string; summary: string | null; body_html: string; kind: Enums<"opportunity_kind">; soum_id: string | null;
  deadline: string | null; age_bands: Enums<"age_band">[]; status: Enums<"publication_status">; publish_at: string | null;
};

export function OpportunityForm({ values, soums, allowAimag, statusOptions, canPublish }: { values: OpportunityFormValues; soums: { id: string; name: string }[]; allowAimag: boolean; statusOptions: Enums<"publication_status">[]; canPublish: boolean }) {
  const [state, dispatch, pending] = useToastAction(saveOpportunity);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state}>
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="min-w-0">
          <div className="space-y-5">
            <Field label="Гарчиг" htmlFor="title" required error={e.title}>
              <Input id="title" name="title" defaultValue={values.title} maxLength={200} required aria-invalid={!!e.title} />
            </Field>
            <Field label="Slug" htmlFor="slug" error={e.slug} hint="Хоосон орхивол гарчгаас автоматаар үүснэ.">
              <Input id="slug" name="slug" defaultValue={values.slug} maxLength={120} />
            </Field>
            <Field label="Товч тайлбар" htmlFor="summary" error={e.summary}>
              <Textarea id="summary" name="summary" defaultValue={values.summary ?? ""} maxLength={400} className="min-h-24" />
            </Field>
            <RichTextEditor id="body" name="body_html" label="Дэлгэрэнгүй" initialHtml={values.body_html} error={e.body_html} />
          </div>
        </Card>
        <aside className="space-y-6">
          <Card title="Нийтлэл">
            <PublishFields status={values.status} publishAt={values.publish_at} options={statusOptions} errors={e} canPublish={canPublish} />
            <SaveButton pending={pending} className="mt-5 w-full" />
          </Card>
          <Card title="Дэлгэрэнгүй">
            <div className="space-y-4">
              <Field label="Төрөл" htmlFor="kind" error={e.kind}>
                <Select id="kind" name="kind" defaultValue={values.kind}>
                  {Object.entries(OPPORTUNITY_KIND_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </Select>
              </Field>
              <SoumSelect soums={soums} allowAimag={allowAimag} value={values.soum_id} error={e.soum_id} />
              <Field label="Эцсийн хугацаа" htmlFor="deadline" error={e.deadline}>
                <Input id="deadline" name="deadline" type="datetime-local" defaultValue={toLocalInput(values.deadline)} />
              </Field>
              <fieldset>
                <legend className="text-sm font-semibold text-ink">Насны бүлэг</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {Object.entries(AGE_BAND_LABELS).map(([k, l]) => (
                    <label key={k} className="flex items-center gap-2 text-sm text-ink-2">
                      <input type="checkbox" name="age_bands" value={k} defaultChecked={values.age_bands.includes(k as Enums<"age_band">)} className="size-4 accent-blue" />
                      {l}
                    </label>
                  ))}
                </div>
                {e.age_bands && <p className="mt-1 text-sm text-red-ink">{e.age_bands}</p>}
              </fieldset>
            </div>
          </Card>
        </aside>
      </div>
    </AdminForm>
  );
}

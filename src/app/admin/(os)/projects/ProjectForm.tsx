"use client";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPicker, type MediaOption } from "@/components/admin/MediaPicker";
import { PublishFields, SoumSelect } from "@/components/admin/PublishFields";
import { useToastAction } from "@/components/admin/useToastAction";
import { Card } from "@/components/admin/ui";
import type { Enums } from "@/types/database";
import { saveProject } from "./actions";

export type ProjectFormValues = {
  id?: string; title: string; slug: string; summary: string | null; body_html: string; soum_id: string | null; year: number | null;
  featured: boolean; cover_media_id: string | null; status: Enums<"publication_status">; publish_at: string | null;
};

export function ProjectForm({ values, soums, allowAimag, media, statusOptions, canPublish }: { values: ProjectFormValues; soums: { id: string; name: string }[]; allowAimag: boolean; media: MediaOption[]; statusOptions: Enums<"publication_status">[]; canPublish: boolean }) {
  const [state, dispatch, pending] = useToastAction(saveProject);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state}>
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="min-w-0">
          <div className="space-y-5">
            <Field label="Төслийн нэр" htmlFor="title" required error={e.title}>
              <Input id="title" name="title" defaultValue={values.title} maxLength={200} required aria-invalid={!!e.title} />
            </Field>
            <Field label="Slug" htmlFor="slug" error={e.slug} hint="Хоосон орхивол нэрнээс автоматаар үүснэ.">
              <Input id="slug" name="slug" defaultValue={values.slug} maxLength={120} />
            </Field>
            <Field label="Товч тайлбар" htmlFor="summary" error={e.summary}>
              <Textarea id="summary" name="summary" defaultValue={values.summary ?? ""} maxLength={400} className="min-h-24" />
            </Field>
            <RichTextEditor id="body" name="body_html" label="Дэлгэрэнгүй" initialHtml={values.body_html} error={e.body_html} hint="Зөвхөн баталгаатай баримт бичнэ: үр дүн, тоо баримтыг зохиохгүй." />
          </div>
        </Card>
        <aside className="space-y-6">
          <Card title="Нийтлэл">
            <PublishFields status={values.status} publishAt={values.publish_at} options={statusOptions} errors={e} canPublish={canPublish} />
            <SaveButton pending={pending} className="mt-5 w-full" />
          </Card>
          <Card title="Дэлгэрэнгүй">
            <div className="space-y-4">
              <SoumSelect soums={soums} allowAimag={allowAimag} value={values.soum_id} error={e.soum_id} />
              <Field label="Он" htmlFor="year" error={e.year}>
                <Input id="year" name="year" type="number" min={2000} max={2100} defaultValue={values.year ?? ""} />
              </Field>
              <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                <input type="checkbox" name="featured" defaultChecked={values.featured} className="size-4 accent-blue" />
                Онцлох төсөл
              </label>
              <MediaPicker name="cover_media_id" options={media} initial={values.cover_media_id} label="Нүүр зураг" />
            </div>
          </Card>
        </aside>
      </div>
    </AdminForm>
  );
}

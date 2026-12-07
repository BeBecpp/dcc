"use client";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { PublishFields } from "@/components/admin/PublishFields";
import { useToastAction } from "@/components/admin/useToastAction";
import { Card } from "@/components/admin/ui";
import { RESOURCE_CATEGORY_LABELS } from "../../_lib/labels";
import type { Enums } from "@/types/database";
import { prepareResourceUpload, saveResource } from "./actions";

export type ResourceFormValues = {
  id?: string; title: string; description: string | null; category: string; file_path: string | null; external_url: string | null;
  is_transparency: boolean; status: Enums<"publication_status">; publish_at: string | null;
};

export function ResourceForm({ values, statusOptions, canPublish }: { values: ResourceFormValues; statusOptions: Enums<"publication_status">[]; canPublish: boolean }) {
  const [state, dispatch, pending] = useToastAction(saveResource);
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
            <Field label="Тайлбар" htmlFor="description" error={e.description}>
              <Textarea id="description" name="description" defaultValue={values.description ?? ""} maxLength={600} className="min-h-24" />
            </Field>
            <Field label="Ангилал" htmlFor="category" error={e.category}>
              <Select id="category" name="category" defaultValue={values.category}>
                {Object.entries(RESOURCE_CATEGORY_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </Select>
            </Field>
            <FileUploadField name="file_path" bucket="resources" initialPath={values.file_path} accept="application/pdf,image/jpeg,image/png" prepare={prepareResourceUpload} label="Файл" hint="PDF, JPG эсвэл PNG, 25 МБ хүртэл. Файл олон нийтэд нээлттэй болно — хувийн мэдээлэлтэй баримт бүү байршуулаарай." />
            <Field label="Эсвэл гадаад холбоос" htmlFor="external_url" error={e.external_url} hint="https:// -ээр эхэлнэ.">
              <Input id="external_url" name="external_url" type="url" defaultValue={values.external_url ?? ""} maxLength={500} />
            </Field>
            <label className="flex items-center gap-2 text-sm font-semibold text-ink">
              <input type="checkbox" name="is_transparency" defaultChecked={values.is_transparency} className="size-4 accent-blue" />
              «Ил тод байдал» хуудсанд харуулах (тайлан, санхүүгийн мэдээлэл)
            </label>
          </div>
        </Card>
        <aside>
          <Card title="Нийтлэл">
            <PublishFields status={values.status} publishAt={values.publish_at} options={statusOptions} errors={e} canPublish={canPublish} />
            <SaveButton pending={pending} className="mt-5 w-full" />
          </Card>
        </aside>
      </div>
    </AdminForm>
  );
}

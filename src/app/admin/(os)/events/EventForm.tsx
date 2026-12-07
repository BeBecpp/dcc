"use client";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPicker, type MediaOption } from "@/components/admin/MediaPicker";
import { PublishFields, SoumSelect } from "@/components/admin/PublishFields";
import { useToastAction } from "@/components/admin/useToastAction";
import { Card } from "@/components/admin/ui";
import { toLocalInput } from "@/lib/format";
import type { Enums } from "@/types/database";
import { saveEvent } from "./actions";

export type EventFormValues = {
  id?: string;
  title: string;
  slug: string;
  summary: string | null;
  body_html: string;
  location_name: string | null;
  soum_id: string | null;
  starts_at: string | null;
  ends_at: string | null;
  capacity: number | null;
  registration_enabled: boolean;
  registration_opens_at: string | null;
  registration_deadline: string | null;
  waitlist_enabled: boolean;
  cover_media_id: string | null;
  status: Enums<"publication_status">;
  publish_at: string | null;
};

export function EventForm({ values, soums, allowAimag, media, statusOptions, canPublish }: {
  values: EventFormValues;
  soums: { id: string; name: string }[];
  allowAimag: boolean;
  media: MediaOption[];
  statusOptions: Enums<"publication_status">[];
  canPublish: boolean;
}) {
  const [state, dispatch, pending] = useToastAction(saveEvent);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state}>
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="space-y-5">
              <Field label="Нэр" htmlFor="title" required error={e.title}>
                <Input id="title" name="title" defaultValue={values.title} maxLength={200} required aria-invalid={!!e.title} />
              </Field>
              <Field label="Slug" htmlFor="slug" error={e.slug} hint="Хоосон орхивол нэрнээс автоматаар үүснэ.">
                <Input id="slug" name="slug" defaultValue={values.slug} maxLength={120} aria-invalid={!!e.slug} />
              </Field>
              <Field label="Товч тайлбар" htmlFor="summary" error={e.summary}>
                <Textarea id="summary" name="summary" defaultValue={values.summary ?? ""} maxLength={400} className="min-h-24" />
              </Field>
              <RichTextEditor id="body" name="body_html" label="Дэлгэрэнгүй" initialHtml={values.body_html} error={e.body_html} />
            </div>
          </Card>
          <Card title="Цаг, байршил" description="Бүх цаг Улаанбаатарын цагаар.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Эхлэх" htmlFor="starts_at" required error={e.starts_at}>
                <Input id="starts_at" name="starts_at" type="datetime-local" defaultValue={toLocalInput(values.starts_at)} required aria-invalid={!!e.starts_at} />
              </Field>
              <Field label="Дуусах" htmlFor="ends_at" error={e.ends_at}>
                <Input id="ends_at" name="ends_at" type="datetime-local" defaultValue={toLocalInput(values.ends_at)} aria-invalid={!!e.ends_at} />
              </Field>
              <Field label="Байршил" htmlFor="location_name" error={e.location_name} className="sm:col-span-2">
                <Input id="location_name" name="location_name" defaultValue={values.location_name ?? ""} maxLength={200} />
              </Field>
              <div className="sm:col-span-2">
                <SoumSelect soums={soums} allowAimag={allowAimag} value={values.soum_id} error={e.soum_id} />
              </div>
            </div>
          </Card>
          <Card title="Бүртгэл" description="Оролцогчдын нэр олон нийтэд хэзээ ч харагдахгүй; зөвхөн тоо харагдана.">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-ink sm:col-span-2">
                <input type="checkbox" name="registration_enabled" defaultChecked={values.registration_enabled} className="size-4 accent-blue" />
                Онлайн бүртгэл идэвхтэй
              </label>
              <Field label="Хүний тоо (хязгаар)" htmlFor="capacity" error={e.capacity} hint="Хоосон бол хязгааргүй.">
                <Input id="capacity" name="capacity" type="number" min={1} max={10000} defaultValue={values.capacity ?? ""} />
              </Field>
              <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold text-ink">
                <input type="checkbox" name="waitlist_enabled" defaultChecked={values.waitlist_enabled} className="size-4 accent-blue" />
                Дүүрвэл хүлээлгийн жагсаалт
              </label>
              <Field label="Бүртгэл нээгдэх" htmlFor="registration_opens_at" error={e.registration_opens_at}>
                <Input id="registration_opens_at" name="registration_opens_at" type="datetime-local" defaultValue={toLocalInput(values.registration_opens_at)} />
              </Field>
              <Field label="Бүртгэл хаагдах" htmlFor="registration_deadline" error={e.registration_deadline}>
                <Input id="registration_deadline" name="registration_deadline" type="datetime-local" defaultValue={toLocalInput(values.registration_deadline)} />
              </Field>
            </div>
          </Card>
        </div>
        <aside className="space-y-6">
          <Card title="Нийтлэл">
            <PublishFields status={values.status} publishAt={values.publish_at} options={statusOptions} errors={e} canPublish={canPublish} />
            <SaveButton pending={pending} className="mt-5 w-full" />
          </Card>
          <Card title="Нүүр зураг">
            <MediaPicker name="cover_media_id" options={media} initial={values.cover_media_id} label="Медиа сангаас" />
          </Card>
        </aside>
      </div>
    </AdminForm>
  );
}

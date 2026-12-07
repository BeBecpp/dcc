"use client";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPicker, type MediaOption } from "@/components/admin/MediaPicker";
import { PublishFields, SoumSelect } from "@/components/admin/PublishFields";
import { useToastAction } from "@/components/admin/useToastAction";
import { Card } from "@/components/admin/ui";
import type { Enums } from "@/types/database";
import { saveNews } from "./actions";

export type NewsFormValues = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body_html: string;
  category_id: string | null;
  soum_id: string | null;
  tags: string[];
  cover_media_id: string | null;
  featured: boolean;
  status: Enums<"publication_status">;
  publish_at: string | null;
  author_display: string | null;
  seo_title: string | null;
  seo_description: string | null;
};

export function NewsForm({ values, categories, soums, allowAimag, media, statusOptions, canPublish }: {
  values: NewsFormValues;
  categories: { id: string; name: string }[];
  soums: { id: string; name: string }[];
  allowAimag: boolean;
  media: MediaOption[];
  statusOptions: Enums<"publication_status">[];
  canPublish: boolean;
}) {
  const [state, dispatch, pending] = useToastAction(saveNews);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state}>
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="space-y-5">
              <Field label="Гарчиг" htmlFor="title" required error={e.title}>
                <Input id="title" name="title" defaultValue={values.title} maxLength={200} required aria-invalid={!!e.title} />
              </Field>
              <Field label="Slug (хаягийн хэсэг)" htmlFor="slug" error={e.slug} hint="Хоосон орхивол гарчгаас автоматаар үүснэ. Жишээ: huukhdiin-erkhiin-udur">
                <Input id="slug" name="slug" defaultValue={values.slug} maxLength={120} pattern="[a-z0-9-]+" aria-invalid={!!e.slug} />
              </Field>
              <Field label="Товч агуулга" htmlFor="excerpt" error={e.excerpt} hint="Жагсаалт болон хайлтад харагдана (400 тэмдэгт хүртэл).">
                <Textarea id="excerpt" name="excerpt" defaultValue={values.excerpt ?? ""} maxLength={400} className="min-h-24" />
              </Field>
              <RichTextEditor id="body" name="body_html" jsonName="body_json" label="Мэдээний бие" initialHtml={values.body_html} error={e.body_html} hint="Хадгалах үед аюулгүй HTML болгон цэвэрлэнэ. Хүүхдийн бүтэн нэр, хувийн мэдээлэл бүү оруулаарай." />
            </div>
          </Card>
          <Card title="Хайлтын системд (SEO)">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="SEO гарчиг" htmlFor="seo_title" error={e.seo_title} hint="70 тэмдэгт хүртэл.">
                <Input id="seo_title" name="seo_title" defaultValue={values.seo_title ?? ""} maxLength={70} />
              </Field>
              <Field label="SEO тайлбар" htmlFor="seo_description" error={e.seo_description} hint="170 тэмдэгт хүртэл.">
                <Input id="seo_description" name="seo_description" defaultValue={values.seo_description ?? ""} maxLength={170} />
              </Field>
            </div>
          </Card>
        </div>
        <aside className="space-y-6">
          <Card title="Нийтлэл">
            <PublishFields status={values.status} publishAt={values.publish_at} options={statusOptions} errors={e} canPublish={canPublish} />
            <SaveButton pending={pending} className="mt-5 w-full" />
          </Card>
          <Card title="Ангилал">
            <div className="space-y-4">
              <Field label="Ангилал" htmlFor="category_id" error={e.category_id}>
                <Select id="category_id" name="category_id" defaultValue={values.category_id ?? ""}>
                  <option value="">Ангилалгүй</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
              <SoumSelect soums={soums} allowAimag={allowAimag} value={values.soum_id} error={e.soum_id} />
              <Field label="Шошго" htmlFor="tags" error={e.tags} hint="Таслалаар тусгаарлана (12 хүртэл).">
                <Input id="tags" name="tags" defaultValue={values.tags.join(", ")} maxLength={600} />
              </Field>
              <Field label="Зохиогчийн нэр (харагдах)" htmlFor="author_display" error={e.author_display} hint="Жишээ: Хэвлэл мэдээллийн баг. Хүүхдийн бүтэн нэр бүү бичээрэй.">
                <Input id="author_display" name="author_display" defaultValue={values.author_display ?? ""} maxLength={80} />
              </Field>
              <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                <input type="checkbox" name="featured" defaultChecked={values.featured} className="size-4 accent-blue" />
                Онцлох мэдээ
              </label>
            </div>
          </Card>
          <Card title="Нүүр зураг">
            <MediaPicker name="cover_media_id" options={media} initial={values.cover_media_id} label="Медиа сангаас" hint="Хүүхэд харагдах зураг зөвхөн хүчинтэй зөвшөөрөлтэй байх ёстой." />
          </Card>
        </aside>
      </div>
    </AdminForm>
  );
}

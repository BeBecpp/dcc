"use client";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { useToastAction } from "@/components/admin/useToastAction";
import { saveKnowledge } from "./actions";

export type KnowledgeValues = { id?: string; title: string; content: string; source_url: string; status: string };

export function KnowledgeForm({ values }: { values: KnowledgeValues }) {
  const [state, dispatch, pending] = useToastAction(saveKnowledge);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-5">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <Field label="Гарчиг" htmlFor="title" required error={e.title}>
        <Input id="title" name="title" defaultValue={values.title} maxLength={200} required />
      </Field>
      <Field label="Агуулга" htmlFor="content" required error={e.content} hint="Энгийн текст, 8000 тэмдэгт хүртэл. Зөвхөн нийтэд нээлттэй, баталгаатай мэдээлэл — хувийн мэдээлэл, дотоод баримт бүү оруулаарай.">
        <Textarea id="content" name="content" defaultValue={values.content} maxLength={8000} className="min-h-64" required />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Эх сурвалж" htmlFor="source_url" required error={e.source_url} hint="Туслах хариултдаа энэ холбоосыг санал болгоно. Жишээ: /join">
          <Input id="source_url" name="source_url" defaultValue={values.source_url} maxLength={300} required />
        </Field>
        <Field label="Төлөв" htmlFor="status" error={e.status}>
          <Select id="status" name="status" defaultValue={values.status}>
            <option value="draft">Ноорог (туслах ашиглахгүй)</option>
            <option value="published">Нийтэлсэн (туслах ашиглана)</option>
            <option value="archived">Архивласан</option>
          </Select>
        </Field>
      </div>
      <SaveButton pending={pending} />
    </AdminForm>
  );
}

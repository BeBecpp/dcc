"use client";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useToastAction } from "@/components/admin/useToastAction";
import type { ContentField } from "@/lib/content";
import { saveContentGroup } from "./actions";

type Row = ContentField & { value: string; customised: boolean };

export function ContentForm({ groupId, fields }: { groupId: string; fields: Row[] }) {
  const [state, dispatch, pending] = useToastAction(saveContentGroup.bind(null, groupId));
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm dispatch={dispatch} state={state} className="space-y-6">
      {fields.map((field) => {
        const id = `c-${field.key.replace(/\./g, "-")}`;
        const hint = [field.hint, field.customised ? "Өөрчлөгдсөн. Хоосон болгож хадгалвал анхны текст сэргэнэ." : null].filter(Boolean).join(" ");
        if (field.kind === "rich") {
          return <RichTextEditor key={field.key} id={id} name={field.key} label={field.label} initialHtml={field.value} error={e[field.key]} hint={hint || undefined} />;
        }
        return (
          <Field key={field.key} label={field.label} htmlFor={id} error={e[field.key]} hint={hint || undefined}>
            {field.kind === "textarea" ? (
              <Textarea id={id} name={field.key} defaultValue={field.value} maxLength={field.max} className="min-h-24" />
            ) : (
              <Input id={id} name={field.key} defaultValue={field.value} maxLength={field.max} />
            )}
          </Field>
        );
      })}
      <p className="text-xs text-ink-3">Зөвхөн зөвлөлийн батлагдсан, үнэн зөв мэдээлэл оруулна. Хадгалмагц сайт шууд шинэчлэгдэнэ.</p>
      <SaveButton pending={pending} />
    </AdminForm>
  );
}

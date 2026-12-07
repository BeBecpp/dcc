"use client";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { useToastAction } from "@/components/admin/useToastAction";
import { toLocalInput } from "@/lib/format";
import { saveAnnouncement } from "./actions";

export type AnnouncementValues = { id?: string; message: string; link_url: string | null; level: string; starts_at: string | null; ends_at: string | null; active: boolean };

export function AnnouncementForm({ values }: { values: AnnouncementValues }) {
  const [state, dispatch, pending] = useToastAction(saveAnnouncement);
  const e = state.fieldErrors ?? {};
  return (
    <AdminForm key={values.id ? "edit" : `new-${state.nonce ?? 0}`} dispatch={dispatch} state={state} className="space-y-4">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <Field label="Зарлалын текст" htmlFor="message" required error={e.message} hint="Сайтын дээд хэсэгт харагдана. 280 тэмдэгт хүртэл.">
        <Textarea id="message" name="message" defaultValue={values.message} maxLength={280} className="min-h-20" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Холбоос" htmlFor="link_url" error={e.link_url} hint="/events эсвэл https://…">
          <Input id="link_url" name="link_url" defaultValue={values.link_url ?? ""} maxLength={300} />
        </Field>
        <Field label="Түвшин" htmlFor="level" error={e.level}>
          <Select id="level" name="level" defaultValue={values.level}>
            <option value="info">Мэдээлэл</option>
            <option value="important">Чухал</option>
          </Select>
        </Field>
        <Field label="Эхлэх" htmlFor="starts_at" error={e.starts_at} hint="Хоосон бол одоо.">
          <Input id="starts_at" name="starts_at" type="datetime-local" defaultValue={toLocalInput(values.starts_at)} />
        </Field>
        <Field label="Дуусах" htmlFor="ends_at" error={e.ends_at} hint="Хоосон бол хугацаагүй.">
          <Input id="ends_at" name="ends_at" type="datetime-local" defaultValue={toLocalInput(values.ends_at)} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-ink">
        <input type="checkbox" name="active" defaultChecked={values.active} className="size-4 accent-blue" />
        Идэвхтэй (сайтад харуулах)
      </label>
      <SaveButton pending={pending}>{values.id ? "Хадгалах" : "Зарлал нэмэх"}</SaveButton>
    </AdminForm>
  );
}

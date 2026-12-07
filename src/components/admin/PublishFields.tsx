import { Field, Input, Select } from "@/components/ui/Field";
import { STATUS_ACTION_LABELS } from "@/app/admin/_lib/labels";
import { STATUS_LABELS, toLocalInput } from "@/lib/format";
import type { Enums } from "@/types/database";

type Status = Enums<"publication_status">;

/** Status workflow + publish time fields used by every publishable editor. */
export function PublishFields({ status, publishAt, options, errors, canPublish }: { status: Status; publishAt: string | null; options: Status[]; errors?: Record<string, string>; canPublish: boolean }) {
  const opts = options.includes(status) ? options : [status, ...options];
  // A disabled <option> is never submitted, so default to an allowed status.
  const initial = options.includes(status) ? status : options.includes("in_review") ? "in_review" : options[0];
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-2">Одоогийн төлөв: <strong className="text-ink">{STATUS_LABELS[status]}</strong></p>
      <Field label="Хадгалахдаа төлөвийг" htmlFor="status" error={errors?.status}>
        <Select id="status" name="status" defaultValue={initial}>
          {opts.map((s) => (
            <option key={s} value={s} disabled={!options.includes(s)}>
              {STATUS_ACTION_LABELS[s]}
              {!options.includes(s) ? " (эрхгүй)" : ""}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Нийтлэх огноо, цаг" htmlFor="publish_at" error={errors?.publish_at} hint="Улаанбаатарын цагаар. Хоосон бол хадгалах үед нийтлэгдэнэ. Ирээдүйн огноо өгвөл товлогдоно.">
        <Input id="publish_at" name="publish_at" type="datetime-local" defaultValue={toLocalInput(publishAt)} />
      </Field>
      {!canPublish && (
        <p className="rounded-2xl bg-orange/12 px-4 py-3 text-sm text-orange-ink">
          Танд нийтлэх эрх байхгүй. Ноорог болгон хадгалах эсвэл «Хянуулахаар илгээх» боломжтой. Нийтлэгдсэн бичлэгийг засвал дахин хянуулах шаардлагатай.
        </p>
      )}
    </div>
  );
}

export function SoumSelect({ soums, allowAimag, value, error, label = "Сум", aimagLabel = "Аймгийн хэмжээнд" }: { soums: { id: string; name: string }[]; allowAimag: boolean; value: string | null; error?: string; label?: string; aimagLabel?: string }) {
  return (
    <Field label={label} htmlFor="soum_id" error={error}>
      <Select id="soum_id" name="soum_id" defaultValue={value ?? ""}>
        {allowAimag && <option value="">{aimagLabel}</option>}
        {soums.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </Select>
    </Field>
  );
}

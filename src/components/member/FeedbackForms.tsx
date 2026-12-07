"use client";
import { useActionState, useState } from "react";
import { Check, Copy, PartyPopper, Search } from "lucide-react";
import { submitFeedback, checkStatus, type FeedbackState, type StatusState } from "@/app/(site)/feedback/actions";
import { BotFields, Field, Input, Select, Textarea, FormMessage } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { FEEDBACK_CATEGORIES, FEEDBACK_STATUS_LABELS, formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

export function FeedbackForm({ startedAt }: { startedAt: number }) {
  const [state, action] = useActionState<FeedbackState, FormData>(submitFeedback, {});
  const [method, setMethod] = useState(state.values?.contact_method ?? "");
  const [copied, setCopied] = useState(false);
  const [category, setCategory] = useState(state.values?.category ?? "");
  const fe = state.fieldErrors ?? {};

  if (state.code) {
    return (
      <div className="flex flex-col items-center rounded-[var(--radius-card)] bg-white p-8 text-center ring-1 ring-line" role="status">
        <Dazukhan state="celebrating" size={150} />
        <PartyPopper className="mt-2 size-7 text-orange" aria-hidden />
        <h2 className="mt-3 text-2xl font-semibold">Баярлалаа! Таны санал ирлээ.</h2>
        <p className="mt-2 max-w-md text-ink-2">Доорх мөрдөх кодыг хадгалаарай. Үүгээр хариуг шалгана. Код дахин харагдахгүй.</p>
        <div className="mt-6 flex items-center gap-2 rounded-2xl bg-paper-2 p-2 pl-5">
          <code className="font-display text-2xl font-bold tracking-[0.2em] text-blue-deep">{state.code}</code>
          <button type="button" onClick={() => { navigator.clipboard?.writeText(state.code!); setCopied(true); }} className="grid size-11 place-items-center rounded-xl bg-white ring-1 ring-line hover:ring-ink-3" aria-label="Код хуулах">
            {copied ? <Check className="size-5 text-green-ink" aria-hidden /> : <Copy className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line sm:p-8" noValidate>
      <BotFields startedAt={startedAt} />
      {state.error && <FormMessage>{state.error}</FormMessage>}
      <fieldset>
        <legend className="text-sm font-semibold text-ink">Юуны тухай вэ? <span className="text-red-ink" aria-hidden>*</span></legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(FEEDBACK_CATEGORIES).map(([v, l]) => (
            <label key={v} className={cn("cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ring-1 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sky", category === v ? "bg-blue text-white ring-blue" : "bg-paper text-ink-2 ring-line hover:ring-ink-3")}>
              <input type="radio" name="category" value={v} checked={category === v} onChange={() => setCategory(v)} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
        {fe.category && <p role="alert" className="mt-2 text-sm font-medium text-red-ink">{fe.category}</p>}
      </fieldset>
      <Field label="Таны санал, хүсэлт" htmlFor="message" required error={fe.message} hint="Нэр, утас, хаяг зэрэг хувийн мэдээллээ энд бүү бичээрэй.">
        <Textarea id="message" name="message" defaultValue={state.values?.message} maxLength={3000} rows={6} aria-invalid={!!fe.message} />
      </Field>
      <Field label="Аль сумын тухай вэ?" htmlFor="soum" hint="Заавал биш">
        <Select id="soum" name="soum" defaultValue={state.values?.soum ?? ""}>
          <option value="">Аймгийн хэмжээнд / Сонгохгүй</option>
          <option value="darkhan">Дархан</option><option value="khongor">Хонгор</option><option value="orkhon">Орхон</option><option value="sharyn-gol">Шарын гол</option>
        </Select>
      </Field>
      <fieldset className="rounded-2xl bg-paper p-5">
        <legend className="px-1 text-sm font-semibold">Хариу авах уу?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {[["", "Хариу хэрэггүй (нэргүй)"], ["email", "Имэйлээр"], ["phone", "Утсаар"]].map(([v, l]) => (
            <label key={v} className="flex items-center gap-2 text-sm"><input type="radio" name="contact_method" value={v} checked={method === v} onChange={() => setMethod(v)} className="size-4 accent-blue" />{l}</label>
          ))}
        </div>
        {method && (
          <Field label={method === "email" ? "Имэйл хаяг" : "Утасны дугаар"} htmlFor="contact_value" error={fe.contact_value} className="mt-4" hint="16-аас доош настай бол эцэг эх, асран хамгаалагчийн холбоо барих мэдээлэл бичээрэй.">
            <Input id="contact_value" name="contact_value" type={method === "email" ? "email" : "tel"} defaultValue={state.values?.contact_value} maxLength={120} />
          </Field>
        )}
      </fieldset>
      <SubmitButton size="lg" variant="primary" className="w-full sm:w-auto">Илгээх</SubmitButton>
    </form>
  );
}

export function StatusForm() {
  const [state, action] = useActionState<StatusState, FormData>(checkStatus, {});
  return (
    <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Search className="size-5 text-blue" aria-hidden />Хариугаа шалгах</h2>
      <form action={action} className="mt-4 flex gap-2">
        <label htmlFor="code" className="sr-only">Мөрдөх код</label>
        <Input id="code" name="code" placeholder="12 тэмдэгт код" defaultValue={state.code} maxLength={14} autoComplete="off" className="font-mono uppercase" />
        <SubmitButton variant="secondary" pendingText="…">Шалгах</SubmitButton>
      </form>
      <div aria-live="polite" className="mt-4">
        {state.error && <FormMessage>{state.error}</FormMessage>}
        {state.result === null && state.code && !state.error && <FormMessage tone="info">Энэ кодоор санал олдсонгүй.</FormMessage>}
        {state.result && (
          <div className="space-y-2 rounded-2xl bg-paper p-4 text-sm">
            <p><span className="font-semibold">Төлөв:</span> {FEEDBACK_STATUS_LABELS[state.result.status as keyof typeof FEEDBACK_STATUS_LABELS] ?? state.result.status}</p>
            <p><span className="font-semibold">Илгээсэн:</span> {formatDate(state.result.created_at)}</p>
            {state.result.public_response && <p className="rounded-xl bg-white p-3 ring-1 ring-line"><span className="font-semibold">Зөвлөлийн хариу:</span> {state.result.public_response}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";
import { useActionState, useState } from "react";
import { submitApplication, type JoinState } from "@/app/(site)/join/actions";
import { Field, Input, Select, Textarea, FormMessage } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { INTEREST_OPTIONS } from "@/lib/format";
import { cn } from "@/lib/cn";

const SOUMS = [["darkhan", "Дархан"], ["khongor", "Хонгор"], ["orkhon", "Орхон"], ["sharyn-gol", "Шарын гол"]] as const;
const AGES = [["under_10", "10-аас доош"], ["10_12", "10–12 нас"], ["13_15", "13–15 нас"], ["16_18", "16–18 нас"]] as const;

export function JoinForm({ defaults }: { defaults: { display_name: string; age_band: string; soum: string } }) {
  const [state, action] = useActionState<JoinState, FormData>(submitApplication, {});
  const [age, setAge] = useState(defaults.age_band);
  const [interests, setInterests] = useState<string[]>([]);
  const [contact, setContact] = useState("account");
  const [motivation, setMotivation] = useState("");
  const fe = state.fieldErrors ?? {};
  const step = (n: number, title: string) => (
    <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-blue font-display text-sm font-bold text-white">{n}</span><h2 className="text-xl font-semibold">{title}</h2></div>
  );
  return (
    <form action={action} className="space-y-8" noValidate>
      {state.error && <FormMessage>{state.error}</FormMessage>}
      {Object.keys(fe).length > 0 && <FormMessage>Зарим талбарыг засна уу.</FormMessage>}

      <section className="space-y-5 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line sm:p-8">
        {step(1, "Миний тухай")}
        <Field label="Нэр" htmlFor="display_name" required error={fe.display_name} hint="Нэр, овгийн эхний үсэг (Жишээ: Тэмүүлэн Б.)">
          <Input id="display_name" name="display_name" defaultValue={defaults.display_name} maxLength={60} aria-invalid={!!fe.display_name} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Насны бүлэг" htmlFor="age_band" required error={fe.age_band}>
            <Select id="age_band" name="age_band" value={age} onChange={(e) => setAge(e.target.value)} aria-invalid={!!fe.age_band}>
              <option value="">Сонгох</option>{AGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
          <Field label="Сум" htmlFor="soum" required error={fe.soum}>
            <Select id="soum" name="soum" defaultValue={defaults.soum} aria-invalid={!!fe.soum}>
              <option value="">Сонгох</option>{SOUMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Сургууль" htmlFor="school" hint="Заавал биш. Жишээ: 5-р сургууль">
          <Input id="school" name="school" maxLength={120} />
        </Field>
      </section>

      <section className="space-y-5 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line sm:p-8">
        {step(2, "Сонирхол ба зорилго")}
        <fieldset>
          <legend className="text-sm font-semibold">Юу сонирхдог вэ? <span className="font-normal text-ink-3">(1–8)</span></legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((opt) => {
              const on = interests.includes(opt);
              return (
                <label key={opt} className={cn("cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ring-1 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sky", on ? "bg-green text-white ring-green" : "bg-paper text-ink-2 ring-line hover:ring-ink-3")}>
                  <input type="checkbox" name="interests" value={opt} checked={on} onChange={() => setInterests((cur) => (on ? cur.filter((x) => x !== opt) : cur.length < 8 ? [...cur, opt] : cur))} className="sr-only" />
                  {opt}
                </label>
              );
            })}
          </div>
          {fe.interests && <p role="alert" className="mt-2 text-sm font-medium text-red-ink">{fe.interests}</p>}
        </fieldset>
        <Field label="Яагаад Хүүхдийн зөвлөлд нэгдэхийг хүсэж байна вэ?" htmlFor="motivation" required error={fe.motivation} hint={`${motivation.length}/2000 · Ямар асуудлыг шийдмээр байна, юу хийж чадах вэ?`}>
          <Textarea id="motivation" name="motivation" rows={6} maxLength={2000} value={motivation} onChange={(e) => setMotivation(e.target.value)} aria-invalid={!!fe.motivation} />
        </Field>
      </section>

      <section className="space-y-5 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line sm:p-8">
        {step(3, "Холбоо ба зөвшөөрөл")}
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Хариуг хэрхэн мэдэх вэ?</legend>
          <label className="flex items-center gap-2 text-sm"><input type="radio" name="contact_method" value="account" checked={contact === "account"} onChange={() => setContact("account")} className="size-4 accent-blue" />Миний хуудсанд мэдэгдэл ирнэ (санал болгож байна)</label>
          <label className="flex items-center gap-2 text-sm"><input type="radio" name="contact_method" value="guardian_phone" checked={contact === "guardian_phone"} onChange={() => setContact("guardian_phone")} className="size-4 accent-blue" />Эцэг эх / асран хамгаалагчийн утсаар</label>
        </fieldset>
        {contact === "guardian_phone" && (
          <Field label="Асран хамгаалагчийн утас" htmlFor="contact_value" error={fe.contact_value}>
            <Input id="contact_value" name="contact_value" type="tel" maxLength={20} />
          </Field>
        )}
        {age !== "16_18" && (
          <label className="flex gap-3 rounded-2xl bg-orange/10 p-4 text-sm">
            <input type="checkbox" name="guardian_consent" className="mt-0.5 size-5 shrink-0 accent-blue" />
            <span>Миний эцэг эх эсвэл асран хамгаалагч энэ өргөдлийг мэдэж, зөвшөөрсөн. (16-аас доош насныханд заавал)
              {fe.guardian_consent && <span role="alert" className="mt-1 block font-semibold text-red-ink">{fe.guardian_consent}</span>}
            </span>
          </label>
        )}
        {age === "16_18" && <input type="hidden" name="guardian_consent" value="on" />}
        <label className="flex gap-3 text-sm text-ink-2">
          <input type="checkbox" name="truthful" className="mt-0.5 size-5 shrink-0 accent-blue" />
          <span>Миний бичсэн мэдээлэл үнэн зөв. Мэдээллийг зөвхөн гишүүнчлэлийн өргөдлийг шийдвэрлэхэд ашиглахыг ойлгосон.
            {fe.truthful && <span role="alert" className="mt-1 block font-semibold text-red-ink">{fe.truthful}</span>}
          </span>
        </label>
      </section>
      <SubmitButton size="lg" variant="accent" className="w-full sm:w-auto">Өргөдөл илгээх</SubmitButton>
    </form>
  );
}

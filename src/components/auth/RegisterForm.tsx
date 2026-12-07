"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { register, type FormState } from "@/app/(auth)/actions";
import { BotFields, Field, Input, Select, FormMessage } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordInput } from "./PasswordInput";

const SOUMS = [["darkhan", "Дархан"], ["khongor", "Хонгор"], ["orkhon", "Орхон"], ["sharyn-gol", "Шарын гол"]] as const;
const AGES = [["under_10", "10-аас доош"], ["10_12", "10–12 нас"], ["13_15", "13–15 нас"], ["16_18", "16–18 нас"]] as const;

export function RegisterForm({ startedAt }: { startedAt: number }) {
  const [state, action] = useActionState<FormState, FormData>(register, {});
  const [age, setAge] = useState(state.values?.age_band ?? "");
  const fe = state.fieldErrors ?? {};
  const needsGuardian = age !== "" && age !== "16_18";
  return (
    <form action={action} className="space-y-5" noValidate>
      <BotFields startedAt={startedAt} />
      {state.error && <FormMessage>{state.error}</FormMessage>}
      <Field label="Нэр" htmlFor="display_name" required error={fe.display_name} hint="Нэр, овгийн эхний үсэг. Жишээ нь: Тэмүүлэн Б.">
        <Input id="display_name" name="display_name" autoComplete="nickname" defaultValue={state.values?.display_name} aria-invalid={!!fe.display_name} maxLength={60} />
      </Field>
      <Field label="Утасны дугаар эсвэл имэйл" htmlFor="login" required error={fe.login} hint="Үүгээр нэвтэрнэ. Бид SMS илгээхгүй.">
        <Input id="login" name="login" autoComplete="username" defaultValue={state.values?.login} aria-invalid={!!fe.login} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Насны бүлэг" htmlFor="age_band" required error={fe.age_band}>
          <Select id="age_band" name="age_band" value={age} onChange={(e) => setAge(e.target.value)} aria-invalid={!!fe.age_band}>
            <option value="">Сонгох</option>
            {AGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Сум" htmlFor="soum" required error={fe.soum}>
          <Select id="soum" name="soum" defaultValue={state.values?.soum ?? ""} aria-invalid={!!fe.soum}>
            <option value="">Сонгох</option>
            {SOUMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
      </div>
      <Field label="Нууц үг" htmlFor="password" required error={fe.password} hint="10+ тэмдэгт, үсэг ба тоо. Утасны дугаараа бүү ашигла.">
        <PasswordInput id="password" name="password" autoComplete="new-password" aria-invalid={!!fe.password} />
      </Field>
      <Field label="Нууц үг давтах" htmlFor="password2" required error={fe.password2}>
        <PasswordInput id="password2" name="password2" autoComplete="new-password" aria-invalid={!!fe.password2} />
      </Field>
      {needsGuardian && (
        <label className="flex gap-3 rounded-2xl bg-orange/10 p-4 text-sm text-ink">
          <input type="checkbox" name="guardian" className="mt-0.5 size-5 shrink-0 accent-blue" />
          <span>Миний эцэг эх эсвэл асран хамгаалагч энэ бүртгэлийг мэдэж, зөвшөөрсөн.{fe.guardian && <span role="alert" className="mt-1 block font-semibold text-red-ink">{fe.guardian}</span>}</span>
        </label>
      )}
      <label className="flex gap-3 text-sm text-ink-2">
        <input type="checkbox" name="terms" className="mt-0.5 size-5 shrink-0 accent-blue" />
        <span><Link href="/terms" className="font-semibold text-blue underline" target="_blank">Үйлчилгээний нөхцөл</Link>, <Link href="/privacy" className="font-semibold text-blue underline" target="_blank">нууцлалын бодлого</Link>-г уншиж, зөвшөөрч байна.{fe.terms && <span role="alert" className="mt-1 block font-semibold text-red-ink">{fe.terms}</span>}</span>
      </label>
      <SubmitButton className="w-full" size="lg">Бүртгүүлэх</SubmitButton>
      <p className="text-center text-sm text-ink-3">Бүртгэлтэй юу? <Link href="/login" className="font-semibold text-blue hover:underline">Нэвтрэх</Link></p>
    </form>
  );
}

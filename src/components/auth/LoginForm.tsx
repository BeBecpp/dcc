"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn, type FormState } from "@/app/(auth)/actions";
import { Field, Input, FormMessage } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordInput } from "./PasswordInput";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      {state.error && <FormMessage>{state.error}</FormMessage>}
      <Field label="Утасны дугаар эсвэл имэйл" htmlFor="login" hint="Жишээ нь: 99112233">
        <Input id="login" name="login" inputMode="text" autoComplete="username" required defaultValue={state.values?.login} placeholder="Утасны дугаар" />
      </Field>
      <Field label="Нууц үг" htmlFor="password">
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton className="w-full" size="lg">Нэвтрэх</SubmitButton>
      <p className="text-center text-sm text-ink-3">
        Бүртгэлгүй юу? <Link href="/register" className="font-semibold text-blue hover:underline">Бүртгүүлэх</Link>
      </p>
      <p className="rounded-2xl bg-paper-2 p-4 text-sm text-ink-2">
        Нууц үгээ мартсан бол зөвлөлийн зохицуулагчид хандаарай. Тэд таны нууц үгийг түр нууц үгээр сэргээж өгнө.
      </p>
    </form>
  );
}

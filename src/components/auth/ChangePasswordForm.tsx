"use client";
import { useActionState } from "react";
import { changePassword, type FormState } from "@/app/(auth)/actions";
import { Field, FormMessage } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordInput } from "./PasswordInput";

export function ChangePasswordForm({ next }: { next: string }) {
  const [state, action] = useActionState<FormState, FormData>(changePassword, {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      {state.error && <FormMessage>{state.error}</FormMessage>}
      <Field label="Шинэ нууц үг" htmlFor="password" required error={fe.password} hint="10+ тэмдэгт, үсэг ба тоо. Утасны дугаар, «admin» зэргийг бүү ашигла.">
        <PasswordInput id="password" name="password" autoComplete="new-password" aria-invalid={!!fe.password} />
      </Field>
      <Field label="Шинэ нууц үг давтах" htmlFor="password2" required error={fe.password2}>
        <PasswordInput id="password2" name="password2" autoComplete="new-password" aria-invalid={!!fe.password2} />
      </Field>
      <SubmitButton className="w-full" size="lg">Нууц үг солих</SubmitButton>
    </form>
  );
}

"use client";
import { useActionState } from "react";
import { answerInfoRequest, type ActionState } from "@/app/(site)/account/actions";
import { Textarea, FormMessage } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function InfoRequestForm({ id, motivation }: { id: string; motivation: string }) {
  const [state, action] = useActionState<ActionState, FormData>(answerInfoRequest, {});
  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      {state.error && <FormMessage>{state.error}</FormMessage>}
      {state.ok && <FormMessage tone="success">{state.ok}</FormMessage>}
      <label htmlFor={`m-${id}`} className="text-sm font-semibold">Хариугаа нэмж, өргөдлөө шинэчлэх</label>
      <Textarea id={`m-${id}`} name="motivation" defaultValue={motivation} rows={5} maxLength={2000} />
      <SubmitButton size="sm">Дахин илгээх</SubmitButton>
    </form>
  );
}

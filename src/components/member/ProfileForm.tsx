"use client";
import { useActionState } from "react";
import { updateProfile, type ActionState } from "@/app/(site)/account/actions";
import { Field, Input, Select, FormMessage } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ProfileForm({ defaults }: { defaults: { display_name: string; age_band: string; soum: string } }) {
  const [state, action] = useActionState<ActionState, FormData>(updateProfile, {});
  return (
    <form action={action} className="space-y-4">
      <div aria-live="polite">{state.error && <FormMessage>{state.error}</FormMessage>}{state.ok && <FormMessage tone="success">{state.ok}</FormMessage>}</div>
      <Field label="Нэр" htmlFor="p-name"><Input id="p-name" name="display_name" defaultValue={defaults.display_name} maxLength={60} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Насны бүлэг" htmlFor="p-age">
          <Select id="p-age" name="age_band" defaultValue={defaults.age_band || "13_15"}>
            <option value="under_10">10-аас доош</option><option value="10_12">10–12 нас</option><option value="13_15">13–15 нас</option><option value="16_18">16–18 нас</option>
          </Select>
        </Field>
        <Field label="Сум" htmlFor="p-soum">
          <Select id="p-soum" name="soum" defaultValue={defaults.soum}>
            <option value="">Сонгоогүй</option><option value="darkhan">Дархан</option><option value="khongor">Хонгор</option><option value="orkhon">Орхон</option><option value="sharyn-gol">Шарын гол</option>
          </Select>
        </Field>
      </div>
      <SubmitButton variant="secondary" size="sm">Хадгалах</SubmitButton>
    </form>
  );
}

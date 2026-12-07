"use client";
import { Field, Input, Select } from "@/components/ui/Field";
import { AdminForm, SaveButton } from "@/components/admin/AdminForm";
import { useToastAction } from "@/components/admin/useToastAction";
import { AGE_BAND_LABELS } from "@/lib/format";
import { ROLE_LABELS, type AppRole } from "@/lib/auth/roles";
import { createAccount } from "./actions";
import { SecretBox } from "./UserControls";

export function CreateAccountForm({ soums, grantable }: { soums: { slug: string; name: string }[]; grantable: readonly AppRole[] }) {
  const [state, dispatch, pending] = useToastAction(createAccount);
  const e = state.fieldErrors ?? {};
  return (
    <div className="space-y-5">
      {state.ok && state.secret && <SecretBox items={state.secret} title="Бүртгэл үүслээ — нэвтрэх мэдээлэл (зөвхөн нэг удаа)" />}
      <AdminForm key={state.nonce ?? 0} dispatch={dispatch} state={state} className="space-y-4">
        <Field label="Утасны дугаар эсвэл имэйл" htmlFor="login" required error={e.login} hint="Утасны дугаар оруулбал тэр дугаараараа нэвтэрнэ.">
          <Input id="login" name="login" maxLength={120} required autoComplete="off" placeholder="99112233" />
        </Field>
        <Field label="Харагдах нэр" htmlFor="display_name" required error={e.display_name}>
          <Input id="display_name" name="display_name" maxLength={80} required autoComplete="off" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Насны бүлэг" htmlFor="age_band" error={e.age_band} hint="Хүүхэд гишүүнд.">
            <Select id="age_band" name="age_band" defaultValue="">
              <option value="">Насанд хүрэгч / заахгүй</option>
              {Object.entries(AGE_BAND_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </Select>
          </Field>
          <Field label="Сум" htmlFor="soum" error={e.soum}>
            <Select id="soum" name="soum" defaultValue="">
              <option value="">Заахгүй</option>
              {soums.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Түр нууц үг" htmlFor="temp_password" error={e.temp_password} hint="Хоосон бол: утсаар бүртгэвэл утасны дугаар, имэйлээр бүртгэвэл санамсаргүй нууц үг. Анх нэвтрэхэд заавал солино.">
          <Input id="temp_password" name="temp_password" maxLength={72} autoComplete="new-password" />
        </Field>
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Ажилтны эрх (заавал биш)</legend>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {grantable.map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm text-ink-2">
                <input type="checkbox" name="roles" value={r} className="size-4 accent-blue" />
                {ROLE_LABELS[r]}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-ink-3">Ажилтны эрхтэй хэрэглэгч нэвтрэхдээ нууц үгээ сольж, хоёр шатлалт баталгаажуулалт тохируулна.</p>
        </fieldset>
        <SaveButton pending={pending} className="w-full">Бүртгэл үүсгэх</SaveButton>
      </AdminForm>
    </div>
  );
}

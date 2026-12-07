"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { ROLE_LABELS, ROLE_DESCRIPTIONS, type AppRole } from "@/lib/auth/roles";
import { toast } from "@/components/admin/toast";
import type { ActionState } from "../../_lib/types";
import { resetUserPassword, setUserRole, setUserSoumScope } from "./actions";

export function SecretBox({ items, title = "Зөвхөн нэг удаа харагдана" }: { items: { label: string; value: string }[]; title?: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div role="status" className="rounded-2xl bg-orange/12 p-4 ring-1 ring-orange/30">
      <p className="text-sm font-semibold text-orange-ink">{title}</p>
      <dl className="mt-3 space-y-2">
        {items.map((it) => (
          <div key={it.label} className="flex items-center gap-2">
            <dt className="w-28 shrink-0 text-xs font-semibold text-ink-3">{it.label}</dt>
            <dd className="flex min-w-0 flex-1 items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-white px-2 py-1 font-mono text-sm text-ink ring-1 ring-line select-all">{it.value}</code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(it.value);
                    setCopied(it.label);
                  } catch {
                    toast("Хуулж чадсангүй. Гараар хуулна уу.", "error");
                  }
                }}
                className="grid size-8 place-items-center rounded-lg bg-white text-ink-2 ring-1 ring-line hover:text-ink"
                aria-label={`${it.label} хуулах`}
              >
                {copied === it.label ? <Check className="size-4 text-green-ink" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-ink-2">Энэ нууц үгийг хэрэглэгчид биечлэн эсвэл аюулгүй сувгаар өгнө. Анх нэвтрэхэд заавал шинэ нууц үг тохируулна. Хуудсыг шинэчлэхэд дахин харагдахгүй.</p>
    </div>
  );
}

export function RoleToggles({ userId, initial, isSelf, grantable }: { userId: string; initial: AppRole[]; isSelf: boolean; grantable: readonly AppRole[] }) {
  const [roles, setRoles] = useState<Set<AppRole>>(() => new Set(initial));
  const [busy, setBusy] = useState<AppRole | null>(null);
  const [, start] = useTransition();
  const router = useRouter();

  function toggle(role: AppRole, grant: boolean) {
    if (grant && role === "super_admin" && !window.confirm("Супер админ эрх нь бүх тохиргоо, хэрэглэгчийн эрхийг удирдах боломж олгоно. Үргэлжлүүлэх үү?")) return;
    if (!grant && role === "safeguarding_officer" && !window.confirm("Хүүхэд хамгааллын ажилтны эрхийг хасах уу?")) return;
    setBusy(role);
    start(async () => {
      const r: ActionState = await setUserRole(userId, role, grant);
      setBusy(null);
      if (r.error) {
        toast(r.error, "error");
        return;
      }
      setRoles((prev) => {
        const next = new Set(prev);
        if (grant) next.add(role);
        else next.delete(role);
        return next;
      });
      toast(r.message ?? "Хадгалагдлаа.");
      router.refresh();
    });
  }

  return (
    <fieldset>
      <legend className="sr-only">Эрхүүд</legend>
      <div className="flex flex-wrap gap-1.5">
        {grantable.map((role) => {
          const on = roles.has(role);
          const locked = isSelf && role === "super_admin" && on;
          return (
            <label
              key={role}
              title={locked ? "Өөрийн супер админ эрхийг хасах боломжгүй" : ROLE_DESCRIPTIONS[role]}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition select-none",
                on ? "bg-blue text-white ring-blue" : "bg-white text-ink-2 ring-line hover:ring-ink-3",
                (locked || busy !== null) && "cursor-not-allowed opacity-70",
              )}
            >
              <input type="checkbox" className="sr-only" checked={on} disabled={locked || busy !== null} onChange={(e) => toggle(role, e.target.checked)} />
              {busy === role ? <Loader2 className="size-3 animate-spin" aria-hidden /> : on ? <Check className="size-3" aria-hidden /> : null}
              {ROLE_LABELS[role]}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SoumScopes({ userId, soums, initial }: { userId: string; soums: { id: string; name: string }[]; initial: string[] }) {
  const [scopes, setScopes] = useState<Set<string>>(() => new Set(initial));
  const [busy, setBusy] = useState(false);
  const [, start] = useTransition();
  function toggle(soumId: string, grant: boolean) {
    setBusy(true);
    start(async () => {
      const r = await setUserSoumScope(userId, soumId, grant);
      setBusy(false);
      if (r.error) {
        toast(r.error, "error");
        return;
      }
      setScopes((prev) => {
        const next = new Set(prev);
        if (grant) next.add(soumId);
        else next.delete(soumId);
        return next;
      });
      toast(r.message ?? "Хадгалагдлаа.");
    });
  }
  return (
    <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <legend className="sr-only">Сумын хамрах хүрээ</legend>
      {soums.map((s) => (
        <label key={s.id} className="inline-flex items-center gap-1.5 text-xs text-ink-2">
          <input type="checkbox" checked={scopes.has(s.id)} disabled={busy} onChange={(e) => toggle(s.id, e.target.checked)} className="size-3.5 accent-blue" />
          {s.name}
        </label>
      ))}
    </fieldset>
  );
}

export function ResetPasswordButton({ userId, email, isPhone }: { userId: string; email: string; isPhone: boolean }) {
  const [pending, start] = useTransition();
  const [secret, setSecret] = useState<{ label: string; value: string }[] | null>(null);
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          const msg = isPhone
            ? "Нууц үгийг түр хугацаанд утасны дугаар болгож сэргээх үү? Хэрэглэгч бүх төхөөрөмжөөс гарна."
            : "Нууц үгийг шинэ түр нууц үгээр сэргээх үү? Хэрэглэгч бүх төхөөрөмжөөс гарна.";
          if (!window.confirm(msg)) return;
          start(async () => {
            const r = await resetUserPassword(userId, email);
            if (r.error) toast(r.error, "error");
            else {
              toast(r.message ?? "Сэргээгдлээ.");
              setSecret(r.secret ?? null);
            }
          });
        }}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-ink-2 ring-1 ring-line hover:text-ink hover:ring-ink-3 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <KeyRound className="size-3.5" aria-hidden />}
        Нууц үг сэргээх
      </button>
      {secret && <SecretBox items={secret} />}
    </div>
  );
}

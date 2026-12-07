"use client";
import { startTransition, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormMessage } from "@/components/ui/Field";
import type { ActionState } from "@/app/admin/_lib/types";

/**
 * Form that dispatches a useActionState action without React's automatic
 * form reset, so typed values survive validation errors.
 */
export function AdminForm({ dispatch, children, className, state, id }: { dispatch: (fd: FormData) => void; children: ReactNode; className?: string; state?: ActionState; id?: string }) {
  return (
    <form
      id={id}
      noValidate
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        if (submitter?.name) fd.set(submitter.name, submitter.value);
        startTransition(() => dispatch(fd));
      }}
    >
      {state?.error && <div className="mb-5"><FormMessage>{state.error}</FormMessage></div>}
      {children}
    </form>
  );
}

export function SaveButton({ pending, children = "Хадгалах", variant = "primary", size = "md", className, name, value, form }: { pending: boolean; children?: ReactNode; variant?: "primary" | "secondary" | "accent" | "danger" | "ghost"; size?: "sm" | "md" | "lg"; className?: string; name?: string; value?: string; form?: string }) {
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending} aria-busy={pending} name={name} value={value} form={form}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending ? "Хадгалж байна…" : children}
    </Button>
  );
}

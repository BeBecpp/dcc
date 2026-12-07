"use client";
import { useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ActionState } from "@/app/admin/_lib/types";
import { toast } from "./toast";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "danger" | "light";

/** Runs a bound server action on click (with optional confirmation) and toasts the result. */
export function ActionButton({ action, children, confirm, variant = "secondary", size = "sm", className, disabled, title }: {
  action: () => Promise<ActionState>;
  children: ReactNode;
  confirm?: string;
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  title?: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      disabled={disabled || pending}
      aria-busy={pending}
      title={title}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const r = await action();
          if (r?.error) toast(r.error, "error");
          else if (r?.ok) toast(r.message ?? "Хадгалагдлаа.");
          router.refresh();
        });
      }}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}

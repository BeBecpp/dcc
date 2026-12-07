"use client";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { dismissToast, useToasts } from "./toast";

export function Toaster() {
  const toasts = useToasts();
  return (
    <div aria-live="polite" aria-atomic="false" className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
      {toasts.map((t) => {
        const Icon = t.tone === "error" ? AlertTriangle : t.tone === "info" ? Info : CheckCircle2;
        return (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm animate-rise items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg ring-1",
              t.tone === "success" && "bg-white text-green-ink ring-green/30",
              t.tone === "error" && "bg-white text-red-ink ring-red/30",
              t.tone === "info" && "bg-white text-blue-deep ring-sky/30",
            )}
          >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p className="flex-1 text-ink">{t.message}</p>
            <button type="button" onClick={() => dismissToast(t.id)} className="text-ink-3 hover:text-ink" aria-label="Хаах">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}

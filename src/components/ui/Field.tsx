import { cn } from "@/lib/cn";
import type { ComponentProps, ReactNode } from "react";

export function Field({ label, hint, error, children, required, htmlFor, className }: { label: string; hint?: ReactNode; error?: string; children: ReactNode; required?: boolean; htmlFor: string; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
        {required && <span className="ml-1 text-red-ink" aria-hidden>*</span>}
      </label>
      {children}
      {hint && !error && <p id={`${htmlFor}-hint`} className="text-sm text-ink-3">{hint}</p>}
      {error && <p id={`${htmlFor}-error`} role="alert" className="text-sm font-medium text-red-ink">{error}</p>}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn("field-input", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn("field-input min-h-32 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn("field-input appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 stroke=%22%235c6680%22 stroke-width=%222%22 fill=%22none%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10", className)} {...props}>
      {children}
    </select>
  );
}

/** Hidden anti-bot fields for public forms (honeypot + start time). */
export function BotFields({ startedAt }: { startedAt?: number }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Вэбсайт
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {startedAt ? <input type="hidden" name="_started" value={startedAt} /> : <StartedAt />}
    </div>
  );
}

function StartedAt() {
  // Rendered on the server at request time.
  // eslint-disable-next-line react-hooks/purity
  return <input type="hidden" name="_started" value={Date.now()} />;
}

export function FormMessage({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-2xl px-4 py-3 text-sm font-medium",
        tone === "error" && "bg-red/10 text-red-ink",
        tone === "success" && "bg-green/12 text-green-ink",
        tone === "info" && "bg-sky/12 text-blue-deep",
      )}
    >
      {children}
    </div>
  );
}

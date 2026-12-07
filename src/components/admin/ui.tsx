import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Section";
import { STATUS_LABELS } from "@/lib/format";
import type { Enums } from "@/types/database";

export function PageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-ink-3 hover:text-ink">
            <ChevronLeft className="size-4" aria-hidden />
            {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ children, className, title, description, actions }: { children: ReactNode; className?: string; title?: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>}
            {description && <p className="mt-1 text-sm text-ink-3">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, href, hint, tone = "blue" }: { label: string; value: number | string | null; href?: string; hint?: string; tone?: "blue" | "orange" | "green" | "purple" | "red" | "sky" }) {
  const bar = { blue: "bg-blue", orange: "bg-orange", green: "bg-green", purple: "bg-purple", red: "bg-red", sky: "bg-sky" }[tone];
  const body = (
    <>
      <span aria-hidden className={cn("absolute inset-y-4 left-0 w-1 rounded-r-full", bar)} />
      <p className="text-sm font-semibold text-ink-3">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-ink">{value === null ? "—" : value}</p>
      {hint && <p className="mt-1 text-xs text-ink-3">{hint}</p>}
    </>
  );
  const cls = "relative block rounded-[var(--radius-card)] bg-white p-5 pl-6 ring-1 ring-line";
  return href ? (
    <Link href={href} className={cn(cls, "transition hover:-translate-y-0.5 hover:shadow-md")}>{body}</Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function TableWrap({ children, empty }: { children: ReactNode; empty?: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line">
      {empty ?? <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">{children}</table></div>}
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th scope="col" className={cn("border-b border-line bg-paper-2/60 px-4 py-3 text-xs font-semibold tracking-wide text-ink-3 uppercase", className)}>{children}</th>;
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("border-b border-line/70 px-4 py-3 align-top text-ink-2", className)}>{children}</td>;
}

export function EmptyRow({ children }: { children: ReactNode }) {
  return <div className="px-6 py-14 text-center text-ink-3">{children}</div>;
}

const STATUS_TONES: Record<Enums<"publication_status">, "neutral" | "orange" | "blue" | "green" | "purple"> = {
  draft: "neutral",
  in_review: "orange",
  scheduled: "blue",
  published: "green",
  archived: "purple",
};

function isFuture(iso: string | null | undefined) {
  return !!iso && new Date(iso).getTime() > Date.now();
}

export function StatusBadge({ status, publishAt }: { status: Enums<"publication_status">; publishAt?: string | null }) {
  const future = (status === "published" || status === "scheduled") && isFuture(publishAt);
  return <Badge tone={future ? "blue" : STATUS_TONES[status]}>{future ? STATUS_LABELS.scheduled : STATUS_LABELS[status]}</Badge>;
}

export function Pagination({ page, pageSize, total, hrefFor }: { page: number; pageSize: number; total: number; hrefFor: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Хуудаслалт" className="mt-4 flex items-center justify-between gap-3 text-sm">
      <p className="text-ink-3">Нийт {total} · {page}/{pages}-р хуудас</p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold ring-1 ring-line hover:ring-ink-3"><ChevronLeft className="size-4" aria-hidden />Өмнөх</Link>
        ) : null}
        {page < pages ? (
          <Link href={hrefFor(page + 1)} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold ring-1 ring-line hover:ring-ink-3">Дараах<ChevronRight className="size-4" aria-hidden /></Link>
        ) : null}
      </div>
    </nav>
  );
}

/** GET filter bar; children are named inputs/selects. */
export function FilterBar({ children, action }: { children: ReactNode; action: string }) {
  return (
    <form action={action} method="get" className="mb-5 flex flex-wrap items-end gap-3 rounded-[var(--radius-card)] bg-white p-4 ring-1 ring-line">
      {children}
      <button type="submit" className="h-11 rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-blue-deep">Шүүх</button>
    </form>
  );
}

export function FilterSelect({ name, label, value, options }: { name: string; label: string; value?: string; options: { value: string; label: string }[] }) {
  return (
    <label className="flex min-w-40 flex-col gap-1 text-xs font-semibold text-ink-3">
      {label}
      <select name={name} defaultValue={value ?? ""} className="field-input h-11 py-2 text-sm">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function KeyValue({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((it) => (
        <div key={it.label}>
          <dt className="text-xs font-semibold tracking-wide text-ink-3 uppercase">{it.label}</dt>
          <dd className="mt-1 whitespace-pre-wrap text-ink">{it.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Notice({ tone = "info", children, className }: { tone?: "info" | "warn" | "danger" | "success"; children: ReactNode; className?: string }) {
  return (
    <div className={cn(
      "rounded-2xl px-4 py-3 text-sm",
      tone === "info" && "bg-sky/10 text-blue-deep",
      tone === "warn" && "bg-orange/12 text-orange-ink",
      tone === "danger" && "bg-red/10 text-red-ink",
      tone === "success" && "bg-green/12 text-green-ink",
      className,
    )}>
      {children}
    </div>
  );
}

/** Two-column editor layout: main form + side column. */
export function EditorGrid({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0 space-y-6">{main}</div>
      <aside className="space-y-6">{side}</aside>
    </div>
  );
}

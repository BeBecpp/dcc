import Link from "next/link";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/** Horizontal, scrollable row of filter chips (links). */
export function ChipRow({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <nav aria-label={label} className={cn("-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]", className)}>
      {children}
    </nav>
  );
}

export function Chip({ href, active, children, count }: { href: string; active?: boolean; children: ReactNode; count?: number }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition",
        active ? "bg-ink text-white" : "bg-white text-ink-2 ring-1 ring-line hover:text-ink hover:ring-ink-3",
      )}
    >
      {children}
      {count !== undefined && <span className={cn("rounded-full px-1.5 text-xs tabular-nums", active ? "bg-white/20" : "bg-paper-2")}>{count}</span>}
    </Link>
  );
}

/** Segmented tabs rendered as links (e.g. upcoming / past). */
export function LinkTabs({ label, items }: { label: string; items: { href: string; label: ReactNode; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="inline-flex rounded-full bg-white p-1.5 ring-1 ring-line">
      {items.map((t) => (
        <Link key={t.href} href={t.href} scroll={false} aria-current={t.active ? "page" : undefined}
          className={cn("inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold transition", t.active ? "bg-blue text-white shadow-sm" : "text-ink-2 hover:text-ink")}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

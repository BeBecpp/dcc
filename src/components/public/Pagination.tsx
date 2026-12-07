import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { buildQuery } from "./params";

/** Server-rendered pagination that preserves the other query parameters. */
export function Pagination({ basePath, page, totalPages, params = {} }: { basePath: string; page: number; totalPages: number; params?: Record<string, string | undefined> }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => `${basePath}${buildQuery({ ...params, page: p > 1 ? p : undefined })}`;
  const pages: (number | "gap")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "gap") pages.push("gap");
  }
  const base = "inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 font-semibold transition";
  return (
    <nav aria-label="Хуудаслалт" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(base, "gap-1 bg-white ring-1 ring-line hover:ring-ink-3")} rel="prev">
          <ChevronLeft className="size-4" aria-hidden /> Өмнөх
        </Link>
      ) : null}
      {pages.map((p, i) =>
        p === "gap" ? (
          <span key={`g${i}`} className="px-1 text-ink-3" aria-hidden>…</span>
        ) : (
          <Link key={p} href={href(p)} aria-current={p === page ? "page" : undefined} aria-label={`${p}-р хуудас`}
            className={cn(base, p === page ? "bg-blue text-white shadow-[0_8px_24px_-12px_rgb(21_72_156/0.6)]" : "bg-white text-ink ring-1 ring-line hover:ring-ink-3")}>
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={href(page + 1)} className={cn(base, "gap-1 bg-white ring-1 ring-line hover:ring-ink-3")} rel="next">
          Дараах <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}

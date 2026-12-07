"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Module } from "@/lib/auth/roles";
import { NavIcon } from "./NavIcon";

export type PaletteItem = { href: string; label: string; group: string; module: Module; keywords?: string };

export function CommandPalette({ items, onClose }: { items: PaletteItem[]; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.label} ${i.group} ${i.keywords ?? ""}`.toLowerCase().includes(q));
  }, [items, query]);
  const current = Math.min(active, Math.max(results.length - 1, 0));

  function go(item: PaletteItem | undefined) {
    if (!item) return;
    onClose();
    router.push(item.href);
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-blue-night/50 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Хурдан шилжих"
        className="w-full max-w-xl overflow-hidden rounded-[var(--radius-card)] bg-white shadow-2xl ring-1 ring-line"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 text-ink-3" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((current + 1) % Math.max(results.length, 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((current - 1 + results.length) % Math.max(results.length, 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(results[current]);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[current] ? `palette-${current}` : undefined}
            placeholder="Модуль хайх… (жишээ нь: мэдээ, өргөдөл)"
            className="h-14 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3"
          />
          <kbd className="rounded-md bg-paper-2 px-1.5 py-0.5 text-[11px] font-semibold text-ink-3">Esc</kbd>
        </div>
        <ul id="palette-results" role="listbox" aria-label="Үр дүн" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-3">Тохирох зүйл олдсонгүй.</li>}
          {results.map((item, i) => (
            <li
              key={item.href + item.label}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === current}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(item)}
              className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm", i === current ? "bg-blue text-white" : "text-ink hover:bg-paper-2")}
            >
              <NavIcon module={item.module} className="size-4 shrink-0" />
              <span className="flex-1 font-semibold">{item.label}</span>
              <span className={cn("text-xs", i === current ? "text-white/70" : "text-ink-3")}>{item.group}</span>
              {i === current && <CornerDownLeft className="size-4" aria-hidden />}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

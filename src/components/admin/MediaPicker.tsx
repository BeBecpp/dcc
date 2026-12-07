"use client";
import { useState } from "react";
import Image from "next/image";
import { ImageOff, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { publicStorageUrl } from "@/lib/supabase/public-env";

export type MediaOption = { id: string; path: string; alt: string };

/**
 * Picks one asset from the media library. Writes either the asset id or its
 * storage path into a hidden input (`valueField`).
 */
export function MediaPicker({ name, options, initial, label, valueField = "id", hint }: { name: string; options: MediaOption[]; initial?: string | null; label: string; valueField?: "id" | "path"; hint?: string }) {
  const [value, setValue] = useState<string>(initial ?? "");
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o[valueField] === value);
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-ink">{label}</p>
      <input type="hidden" name={name} value={value} />
      <div className="flex items-center gap-3">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-paper-2 ring-1 ring-line">
          {selected ? (
            <Image src={publicStorageUrl("public-media", selected.path)} alt={selected.alt} fill unoptimized className="object-cover" />
          ) : (
            <ImageOff className="size-6 text-ink-3" aria-hidden />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setOpen((v) => !v)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-ink-3" aria-expanded={open}>
            {selected ? "Солих" : "Медиа сангаас сонгох"}
          </button>
          {value && (
            <button type="button" onClick={() => setValue("")} className="rounded-full px-3 py-2 text-sm font-semibold text-red-ink hover:bg-red/10">Арилгах</button>
          )}
        </div>
      </div>
      {hint && <p className="text-sm text-ink-3">{hint}</p>}
      {open && (
        <div className="rounded-2xl bg-paper-2 p-3 ring-1 ring-line">
          {options.length === 0 ? (
            <p className="p-4 text-center text-sm text-ink-3">Медиа сан хоосон байна. Эхлээд «Медиа сан» хэсэгт зураг байршуулна уу.</p>
          ) : (
            <ul className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
              {options.map((o) => {
                const active = o[valueField] === value;
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setValue(o[valueField]);
                        setOpen(false);
                      }}
                      className={cn("relative block aspect-square w-full overflow-hidden rounded-lg ring-2", active ? "ring-blue" : "ring-transparent hover:ring-ink-3")}
                      title={o.alt}
                      aria-pressed={active}
                    >
                      <Image src={publicStorageUrl("public-media", o.path)} alt={o.alt} fill unoptimized className="object-cover" />
                      {active && <span className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-blue text-white"><Check className="size-4" aria-hidden /></span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

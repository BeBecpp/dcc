"use client";
import { useMemo, useRef, useState } from "react";
import { FileUp, Loader2, Paperclip, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { publicStorageUrl } from "@/lib/supabase/public-env";
import { toast } from "./toast";

type Prepare = (meta: { name: string; type: string; size: number }) => Promise<{ path?: string; error?: string }>;

/**
 * Uploads a file straight to Supabase Storage with the signed-in browser
 * session (storage RLS applies) after the server has approved the file and
 * chosen the object path. Writes the path to a hidden input.
 */
export function FileUploadField({ name, bucket, initialPath, accept, prepare, label, hint }: { name: string; bucket: "resources" | "public-media"; initialPath?: string | null; accept: string; prepare: Prepare; label: string; hint?: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [path, setPath] = useState(initialPath ?? "");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    setBusy(true);
    const prep = await prepare({ name: file.name, type: file.type, size: file.size });
    if (!prep.path) {
      setBusy(false);
      toast(prep.error ?? "Файлыг хүлээн авах боломжгүй.", "error");
      return;
    }
    const { error } = await supabase.storage.from(bucket).upload(prep.path, file, { contentType: file.type, upsert: false, cacheControl: "3600" });
    setBusy(false);
    if (error) {
      toast("Файл байршуулахад алдаа гарлаа. Эрх эсвэл файлын хэмжээг шалгана уу.", "error");
      return;
    }
    setPath(prep.path);
    toast("Файл байршлаа. Хадгалах товчийг дарахаа мартуузай.", "info");
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-ink">{label}</p>
      <input type="hidden" name={name} value={path} />
      {path ? (
        <div className="flex items-center gap-2 rounded-xl bg-paper-2 px-3 py-2 text-sm">
          <Paperclip className="size-4 shrink-0 text-ink-3" aria-hidden />
          <a href={publicStorageUrl(bucket, path)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate font-medium text-blue hover:underline">{path.split("/").pop()}</a>
          <button type="button" onClick={() => setPath("")} className="rounded-full p-1 text-ink-3 hover:bg-white hover:text-red-ink" aria-label="Файлыг салгах"><X className="size-4" aria-hidden /></button>
        </div>
      ) : null}
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void onFile(f);
        }}
      />
      <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-ink-3 disabled:opacity-60">
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FileUp className="size-4" aria-hidden />}
        {busy ? "Байршуулж байна…" : path ? "Өөр файл байршуулах" : "Файл сонгох"}
      </button>
      {hint && <p className="text-sm text-ink-3">{hint}</p>}
    </div>
  );
}

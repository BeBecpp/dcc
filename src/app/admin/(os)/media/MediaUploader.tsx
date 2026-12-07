"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Field, FormMessage, Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/admin/toast";
import { createMediaAsset, prepareMediaUpload } from "./actions";

type Consent = { id: string; title: string };

function readSize(url: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function MediaUploader({ consents }: { consents: Consent[] }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [children, setChildren] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  function pick(f: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function submit(form: HTMLFormElement) {
    setError(null);
    setErrors({});
    if (!file) {
      setErrors({ file: "Зураг сонгоно уу." });
      return;
    }
    const fd = new FormData(form);
    const meta = {
      alt: String(fd.get("alt") ?? ""),
      credit: String(fd.get("credit") ?? ""),
      contains_children: fd.get("contains_children") === "on",
      consent_id: String(fd.get("consent_id") ?? ""),
    };
    setBusy(true);
    try {
      const prep = await prepareMediaUpload({ name: file.name, type: file.type, size: file.size, ...meta });
      if (!prep.path) {
        setErrors(prep.fieldErrors ?? {});
        setError(prep.error ?? "Зургийг хүлээн авах боломжгүй.");
        return;
      }
      const size = preview ? await readSize(preview) : null;
      const { error: upErr } = await createClient().storage.from("public-media").upload(prep.path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
      if (upErr) {
        setError("Зураг байршуулахад алдаа гарлаа. Эрх эсвэл файлын хэмжээг шалгана уу.");
        return;
      }
      const created = await createMediaAsset({
        path: prep.path,
        alt: meta.alt,
        credit: meta.credit,
        contains_children: meta.contains_children ? "on" : "",
        consent_id: meta.consent_id,
        width: size ? String(size.width) : "",
        height: size ? String(size.height) : "",
      });
      if (created.error) {
        setErrors(created.fieldErrors ?? {});
        setError(created.error);
        return;
      }
      toast(created.message ?? "Зураг нэмэгдлээ.");
      form.reset();
      pick(null);
      setChildren(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      ref={formRef}
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit(e.currentTarget);
      }}
    >
      {error && <FormMessage>{error}</FormMessage>}
      <div>
        <label htmlFor="media-file" className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-paper/60 p-5 text-center text-sm text-ink-3 hover:border-ink-3">
          {preview ? (
            <Image src={preview} alt="Сонгосон зургийн урьдчилсан харагдац" width={320} height={200} unoptimized className="max-h-48 w-auto rounded-xl object-contain" />
          ) : (
            <>
              <ImagePlus className="size-8" aria-hidden />
              <span className="font-semibold text-ink">Зураг сонгох</span>
              <span>JPG, PNG, WEBP, AVIF · 8 МБ хүртэл</span>
            </>
          )}
        </label>
        <input id="media-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        {errors.file && <p className="mt-1 text-sm text-red-ink" role="alert">{errors.file}</p>}
      </div>
      <Field label="Тайлбар текст (alt)" htmlFor="alt" required error={errors.alt} hint="Харааны бэрхшээлтэй хүнд зориулж зурагт юу байгааг товч бичнэ. Хүүхдийн нэр бүү бичээрэй.">
        <Input id="alt" name="alt" maxLength={300} required />
      </Field>
      <Field label="Зохиогч / эх сурвалж" htmlFor="credit" error={errors.credit}>
        <Input id="credit" name="credit" maxLength={160} />
      </Field>
      <label className="flex items-start gap-2 text-sm font-semibold text-ink">
        <input type="checkbox" name="contains_children" checked={children} onChange={(e) => setChildren(e.target.checked)} className="mt-0.5 size-4 accent-blue" />
        Зурагт хүүхэд таних боломжтойгоор харагдаж байна
      </label>
      {children && (
        <Field label="Нийтлэх зөвшөөрөл" htmlFor="consent_id" required error={errors.consent_id} hint="Хүчинтэй зөвшөөрөл байхгүй бол зургийг байршуулахгүй.">
          <Select id="consent_id" name="consent_id" defaultValue="">
            <option value="">— Сонгох —</option>
            {consents.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
        </Field>
      )}
      <Button type="submit" className="w-full" disabled={busy} aria-busy={busy}>
        {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {busy ? "Байршуулж байна…" : "Байршуулах"}
      </Button>
    </form>
  );
}

"use client";
import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { EMERGENCY } from "@/lib/site";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";

  useEffect(() => {
    // Only the opaque digest is logged; never message bodies or personal data.
    if (digest) console.error("Page error", digest);
  }, [digest]);

  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Dazukhan state="error" size={170} />
      <h1 className="mt-6 text-3xl font-semibold sm:text-5xl">Өө, ямар нэг юм буруу боллоо</h1>
      <p className="mt-4 max-w-lg text-lg text-ink-2">Хуудсыг ачаалах үед алдаа гарлаа. Дахин оролдоод үзээрэй — ихэнхдээ энэ нь тусалдаг.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" size="lg" onClick={() => retry()}><RotateCw className="size-5" aria-hidden />Дахин оролдох</Button>
        <Link href="/" className="inline-flex h-14 items-center gap-2 rounded-full bg-white px-7 font-semibold text-ink ring-1 ring-line hover:ring-ink-3"><Home className="size-5" aria-hidden />Нүүр хуудас</Link>
      </div>
      {digest && <p className="mt-6 text-xs text-ink-3">Алдааны код: <code>{digest}</code></p>}
      <p className="mt-10 text-sm text-ink-3">
        Яаралтай тусламж хэрэгтэй бол: <a href={`tel:${EMERGENCY.child.number}`} className="font-semibold text-ink underline">{EMERGENCY.child.number}</a> · <a href={`tel:${EMERGENCY.police.number}`} className="font-semibold text-ink underline">{EMERGENCY.police.number}</a>
      </p>
    </section>
  );
}

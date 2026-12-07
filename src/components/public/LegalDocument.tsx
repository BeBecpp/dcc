import Link from "next/link";
import { CalendarCheck2, FileWarning } from "lucide-react";
import type { ReactNode } from "react";
import { PageHero } from "@/components/ui/Section";
import { formatDate } from "@/lib/format";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** Shared layout for policy pages: hero, draft notice, sticky table of contents. */
export function LegalDocument({ eyebrow, title, intro, effective, sections, related }: {
  eyebrow: string; title: string; intro: ReactNode; effective: string; sections: LegalSection[]; related: { href: string; label: string };
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro}>
        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold text-ink-2 ring-1 ring-line">
            <CalendarCheck2 className="size-4 text-green-ink" aria-hidden /> Хүчинтэй болох огноо: <time dateTime={effective}>{formatDate(effective)}</time>
          </span>
        </div>
      </PageHero>
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[17rem_minmax(0,1fr)] lg:py-20">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <nav aria-label="Агуулга" className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
            <p className="eyebrow">Агуулга</p>
            <ol className="mt-3 space-y-1 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex gap-2 rounded-lg px-2 py-1.5 text-ink-2 hover:bg-paper-2 hover:text-ink">
                    <span className="w-5 shrink-0 font-semibold text-ink-3 tabular-nums">{i + 1}.</span>{s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <Link href={related.href} className="mt-4 block rounded-[var(--radius-card)] bg-paper-2 p-5 text-sm font-semibold text-blue hover:underline">{related.label} →</Link>
        </aside>
        <div className="min-w-0">
          <div role="note" className="mb-10 flex gap-4 rounded-[var(--radius-card)] border border-orange/40 bg-orange/10 p-5 sm:p-6">
            <FileWarning className="size-6 shrink-0 text-orange-ink" aria-hidden />
            <div>
              <p className="font-semibold text-ink">Хуулийн хяналт хүлээж буй төсөл</p>
              <p className="mt-1 text-ink-2">
                Энэ баримт бичиг нь системийн бодит ажиллагааг тайлбарласан төсөл бөгөөд Зөвлөл хуульчаар хянуулж батлах хүртэл
                өөрчлөгдөж болно. Асуулт байвал <Link href="/contact" className="font-semibold text-blue underline">бидэнтэй холбогдоно уу</Link>.
              </p>
            </div>
          </div>
          <div className="space-y-12">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                <h2 id={`${s.id}-h`} className="flex items-baseline gap-3 text-2xl font-semibold sm:text-[1.7rem]">
                  <span className="font-display text-lg text-orange">{String(i + 1).padStart(2, "0")}</span>{s.title}
                </h2>
                <div className="prose-council mt-4 max-w-none">{s.body}</div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

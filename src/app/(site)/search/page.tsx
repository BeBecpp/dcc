import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarHeart, FileText, Lightbulb, Newspaper, SearchX, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { PageHero, EmptyState } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { SearchBox } from "@/components/public/SearchBox";
import { cleanQuery } from "@/components/public/params";

export const metadata: Metadata = {
  title: "Хайлт",
  description: "Мэдээ, арга хэмжээ, төсөл, боломж, материалаас хайх.",
  robots: { index: false, follow: true },
};

const KINDS: Record<string, { label: string; icon: LucideIcon; tone: string }> = {
  news: { label: "Мэдээ", icon: Newspaper, tone: "bg-blue/10 text-blue" },
  event: { label: "Арга хэмжээ", icon: CalendarHeart, tone: "bg-green/12 text-green-ink" },
  project: { label: "Төсөл", icon: Lightbulb, tone: "bg-orange/15 text-orange-ink" },
  opportunity: { label: "Боломж", icon: Sparkles, tone: "bg-purple/10 text-purple" },
  resource: { label: "Материал", icon: FileText, tone: "bg-sky/15 text-blue-deep" },
  page: { label: "Сайтын мэдээлэл", icon: BookOpen, tone: "bg-paper-2 text-ink-2" },
};
const ORDER = ["page", "news", "event", "opportunity", "project", "resource"];
const SUGGESTIONS = ["гишүүн", "арга хэмжээ", "тусламж", "сум", "хувийн мэдээлэл"];

type Result = { kind: string; title: string; summary: string | null; url: string; published: string | null };

/** Only same-site paths are rendered as links. */
const safeUrl = (u: string) => (u.startsWith("/") && !u.startsWith("//") ? u : "/");

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = cleanQuery(sp.q);
  let results: Result[] = [];
  let failed = false;
  if (q.length >= 2) {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("search_public", { q, max_results: 30 });
    failed = Boolean(error);
    results = (data ?? []) as Result[];
  }
  const groups = ORDER.map((k) => ({ kind: k, items: results.filter((r) => r.kind === k) })).filter((g) => g.items.length);
  const otherKinds = [...new Set(results.map((r) => r.kind))].filter((k) => !ORDER.includes(k));
  for (const k of otherKinds) groups.push({ kind: k, items: results.filter((r) => r.kind === k) });

  return (
    <>
      <PageHero eyebrow="Хайлт" title={q ? <>«<span className="text-blue">{q}</span>»</> : "Юу хайж байна?"} intro={q ? (results.length ? `${results.length} үр дүн олдлоо.` : undefined) : "Мэдээ, арга хэмжээ, төсөл, боломж, материалаас нэг дор хайна."}>
        <SearchBox action="/search" defaultValue={q} size="lg" placeholder="Жишээ нь: арга хэмжээ, гишүүнчлэл…" className="mt-8 max-w-2xl" />
        {!q && (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-3">Түгээмэл:</span>
            {SUGGESTIONS.map((s) => (
              <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="rounded-full bg-white px-3 py-1.5 font-semibold text-ink-2 ring-1 ring-line hover:text-ink hover:ring-ink-3">{s}</Link>
            ))}
          </div>
        )}
      </PageHero>

      <section className="container-x py-12 lg:py-16" aria-live="polite">
        {!q ? (
          <div className="flex flex-col items-center py-6 text-center">
            <Dazukhan state="listening" size={150} />
            <p className="mt-4 max-w-md text-ink-3">Дор хаяж 2 үсэг бичээд хайгаарай.</p>
          </div>
        ) : q.length < 2 ? (
          <EmptyState title="Хайлтын үг хэт богино байна" body="Дор хаяж 2 үсэг бичнэ үү." mascot={<Dazukhan state="thinking" size={110} />} />
        ) : failed ? (
          <EmptyState title="Хайлт түр ажиллахгүй байна" body="Хэсэг хугацааны дараа дахин оролдоно уу." mascot={<Dazukhan state="error" size={110} />} />
        ) : groups.length === 0 ? (
          <EmptyState
            title="Юу ч олдсонгүй"
            body={`«${q}» гэсэн үгээр үр дүн олдсонгүй. Өөр үг, эсвэл богино хэлбэрээр хайгаад үзээрэй.`}
            mascot={<span className="grid size-20 place-items-center rounded-full bg-paper-2"><SearchX className="size-9 text-ink-3" aria-hidden /></span>}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink href="/news" size="sm" variant="secondary">Мэдээ</ButtonLink>
                <ButtonLink href="/events" size="sm" variant="secondary">Арга хэмжээ</ButtonLink>
                <ButtonLink href="/help" size="sm" variant="secondary">Тусламж</ButtonLink>
              </div>
            }
          />
        ) : (
          <div className="grid gap-12 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <nav aria-label="Үр дүнгийн төрөл" className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
              <ul className="space-y-1">
                {groups.map((g) => {
                  const meta = KINDS[g.kind] ?? KINDS.page;
                  return (
                    <li key={g.kind}>
                      <a href={`#k-${g.kind}`} className="flex items-center justify-between rounded-xl px-3 py-2 font-semibold text-ink-2 hover:bg-white hover:text-ink">
                        <span className="flex items-center gap-2"><meta.icon className="size-4" aria-hidden />{meta.label}</span>
                        <span className="text-sm text-ink-3 tabular-nums">{g.items.length}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="space-y-12">
              {groups.map((g) => {
                const meta = KINDS[g.kind] ?? KINDS.page;
                return (
                  <section key={g.kind} id={`k-${g.kind}`} aria-labelledby={`h-${g.kind}`} className="scroll-mt-28">
                    <h2 id={`h-${g.kind}`} className="flex items-center gap-3 text-xl font-semibold">
                      <span className={`grid size-9 place-items-center rounded-xl ${meta.tone}`}><meta.icon className="size-4.5" aria-hidden /></span>
                      {meta.label}<span className="text-base font-normal text-ink-3">({g.items.length})</span>
                    </h2>
                    <ul className="mt-5 grid gap-3">
                      {g.items.map((r) => (
                        <li key={`${r.kind}-${r.url}`}>
                          <Link href={safeUrl(r.url)} className="group flex gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-ink-3">
                            <div className="min-w-0 flex-1">
                              <h3 className="text-lg font-semibold leading-snug group-hover:text-blue">{r.title}</h3>
                              {r.summary && <p className="mt-1 line-clamp-2 text-ink-2">{r.summary}</p>}
                              {r.published && g.kind !== "page" && <p className="mt-2 text-sm text-ink-3">{formatDate(r.published)}</p>}
                            </div>
                            <ArrowUpRight className="size-5 shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

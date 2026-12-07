import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, MapPin, Sparkles, Users } from "lucide-react";
import { getOpportunities } from "@/lib/data/public";
import { AGE_BAND_LABELS, OPPORTUNITY_KIND_LABELS, formatDate, isPast } from "@/lib/format";
import { PageHero, EmptyState, Badge } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { RichText } from "@/components/public/RichText";
import { Chip, ChipRow } from "@/components/public/Chips";
import { firstParam } from "@/components/public/params";

export const metadata: Metadata = {
  title: "Боломжууд",
  description: "Хүүхэд, өсвөр үеийнхэнд зориулсан сайн дурын ажил, төслийн дуудлага, гишүүн элсэлт болон бусад боломжууд.",
  alternates: { canonical: "/opportunities" },
};

type Kind = keyof typeof OPPORTUNITY_KIND_LABELS;
const KIND_TONE: Record<Kind, string> = {
  volunteer: "bg-green", project_call: "bg-blue", membership_campaign: "bg-orange", event_role: "bg-purple", other: "bg-sky",
};

export default async function OpportunitiesPage({ searchParams }: PageProps<"/opportunities">) {
  const sp = await searchParams;
  const all = await getOpportunities({ limit: 100 });
  const kindParam = firstParam(sp.kind);
  const kind = kindParam && kindParam in OPPORTUNITY_KIND_LABELS ? (kindParam as Kind) : undefined;
  const items = kind ? all.filter((o) => o.kind === kind) : all;
  const kinds = (Object.keys(OPPORTUNITY_KIND_LABELS) as Kind[]).filter((k) => all.some((o) => o.kind === k));

  return (
    <>
      <PageHero
        eyebrow="Чамд зориулсан"
        title={<>Боломжууд <span className="text-orange-ink">хүлээж байна</span></>}
        intro="Сайн дурын ажил, төслийн дуудлага, арга хэмжээнд үүрэг гүйцэтгэх боломж — өөрийгөө хөгжүүлж, бусдад туслах арга зам."
      />

      <section className="container-x py-12 lg:py-16">
        {kinds.length > 1 && (
          <ChipRow label="Төрлөөр шүүх" className="mb-10">
            <Chip href="/opportunities" active={!kind} count={all.length}>Бүгд</Chip>
            {kinds.map((k) => (
              <Chip key={k} href={`/opportunities?kind=${k}`} active={kind === k} count={all.filter((o) => o.kind === k).length}>{OPPORTUNITY_KIND_LABELS[k]}</Chip>
            ))}
          </ChipRow>
        )}

        {items.length === 0 ? (
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <EmptyState
              title="Одоогоор нээлттэй боломж алга"
              body="Шинэ боломж зарлагдмагц энд гарна. Гишүүн болсноор мэдэгдэл хүлээн авах боломжтой."
              mascot={<Dazukhan state="resting" size={120} />}
              action={<ButtonLink href="/join" variant="accent" size="sm">Гишүүн болох</ButtonLink>}
            />
            <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-blue to-blue-deep p-8 text-white">
              <Sparkles className="size-8 text-orange" aria-hidden />
              <h2 className="mt-4 text-2xl font-semibold">Энд юу гарах вэ?</h2>
              <ul className="mt-4 space-y-2 text-white/85">
                {Object.values(OPPORTUNITY_KIND_LABELS).filter((l) => l !== "Бусад").map((l) => <li key={l} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-orange" />{l}</li>)}
              </ul>
              <p className="mt-6 text-sm text-white/70">Санаа байна уу? <Link href="/feedback" className="font-semibold text-white underline">Бидэнд хэлээрэй</Link>.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-5">
            {items.map((o) => {
              const closed = isPast(o.deadline);
              return (
                <article key={o.id} id={o.slug} className="group scroll-mt-28 overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line transition target:ring-4 target:ring-orange/60 md:grid md:grid-cols-[14rem_1fr]">
                  <div className={`relative flex flex-col justify-between gap-4 p-6 text-white ${KIND_TONE[o.kind] ?? "bg-blue"}`}>
                    <span className="text-sm font-semibold">{OPPORTUNITY_KIND_LABELS[o.kind] ?? o.kind}</span>
                    <div>
                      <CalendarDays className="size-5 opacity-80" aria-hidden />
                      <p className="mt-1 text-sm opacity-90">{o.deadline ? "Эцсийн хугацаа" : "Хугацаа"}</p>
                      <p className="font-display text-lg font-semibold leading-tight">{o.deadline ? formatDate(o.deadline) : "Заагаагүй"}</p>
                    </div>
                  </div>
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap gap-2">
                      {closed && <Badge tone="red">Хугацаа дууссан</Badge>}
                      {o.soum && <Badge><MapPin className="size-3" aria-hidden />{o.soum.name}</Badge>}
                      {o.age_bands?.map((a) => <Badge key={a} tone="purple"><Users className="size-3" aria-hidden />{AGE_BAND_LABELS[a as keyof typeof AGE_BAND_LABELS] ?? a}</Badge>)}
                    </div>
                    <h2 className="mt-3 text-2xl font-semibold leading-snug">
                      <a href={`#${o.slug}`} className="hover:text-blue">{o.title}</a>
                    </h2>
                    {o.summary && <p className="mt-2 text-lg text-ink-2">{o.summary}</p>}
                    {o.body_html && (
                      <details className="mt-4 group/d">
                        <summary className="cursor-pointer list-none font-semibold text-blue marker:hidden [&::-webkit-details-marker]:hidden">
                          <span className="group-open/d:hidden">Дэлгэрэнгүй унших ↓</span><span className="hidden group-open/d:inline">Хураах ↑</span>
                        </summary>
                        <RichText html={o.body_html} className="mt-4" />
                      </details>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

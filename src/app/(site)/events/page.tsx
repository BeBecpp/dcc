import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarClock, History, MapPin, Clock } from "lucide-react";
import { getEvents, type EventListItem } from "@/lib/data/public";
import { formatDateTime, formatShort } from "@/lib/format";
import { PageHero, EmptyState, Badge } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { BrandArt } from "@/components/brand/Pattern";
import { EventCard } from "@/components/content/Cards";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { LinkTabs } from "@/components/public/Chips";
import { firstParam } from "@/components/public/params";

export const metadata: Metadata = {
  title: "Арга хэмжээ",
  description: "Хүүхдийн Зөвлөлийн сургалт, хурал, аян, уулзалт. Удахгүй болох болон өнгөрсөн арга хэмжээнүүд.",
  alternates: { canonical: "/events" },
};

const MONTH_FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ulaanbaatar", year: "numeric", month: "2-digit" });

function groupByMonth(items: EventListItem[]) {
  const groups = new Map<string, EventListItem[]>();
  for (const e of items) {
    const key = MONTH_FMT.format(new Date(e.starts_at));
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  return [...groups.entries()].map(([key, list]) => {
    const [y, m] = key.split("-");
    return { key, label: `${y} оны ${Number(m)}-р сар`, list };
  });
}

function NextEvent({ e }: { e: EventListItem }) {
  const d = formatShort(e.starts_at);
  return (
    <Link href={`/events/${e.slug}`} className="group relative mb-12 grid overflow-hidden rounded-[2rem] bg-blue-deep text-white shadow-[0_40px_80px_-40px_rgb(11_45_107/0.6)] sm:grid-cols-[auto_1fr]">
      <BrandArt name="grid-outline" className="absolute -right-32 -bottom-40 w-[46rem] max-w-none opacity-[0.12] invert" sizes="46rem" />
      <div className="relative flex flex-col items-center justify-center bg-orange px-10 py-8 text-ink">
        <span className="text-sm font-semibold uppercase">Дараагийнх</span>
        <span className="font-display text-7xl leading-none font-bold">{d.day}</span>
        <span className="mt-1 font-semibold">{d.month}</span>
      </div>
      <div className="relative p-8 sm:p-10">
        <div className="flex flex-wrap gap-2">
          {e.soum && <Badge className="bg-white/15 text-white">{e.soum.name}</Badge>}
          {e.registration_enabled && <Badge className="bg-green text-white">Бүртгэл нээлттэй</Badge>}
        </div>
        <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">{e.title}</h2>
        {e.summary && <p className="mt-3 max-w-2xl text-white/80">{e.summary}</p>}
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/75">
          <span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{formatDateTime(e.starts_at)}</span>
          {e.location_name && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{e.location_name}</span>}
        </div>
        <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-orange">Дэлгэрэнгүй <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
      </div>
    </Link>
  );
}

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  const sp = await searchParams;
  const past = firstParam(sp.view) === "past";
  const events = await getEvents({ when: past ? "past" : "upcoming", limit: 60 });
  const [next, ...rest] = events;
  const groups = groupByMonth(past ? events : rest);

  return (
    <>
      <PageHero
        eyebrow="Хамтдаа"
        title={<>Арга <span className="text-green-ink">хэмжээ</span></>}
        intro="Сургалт, хурал, аян, уулзалт — оролцож, суралцаж, дуу хоолойгоо хүргэх боломж."
      >
        <div className="mt-8">
          <LinkTabs
            label="Арга хэмжээний харагдац"
            items={[
              { href: "/events", label: <><CalendarClock className="size-4" aria-hidden />Удахгүй</>, active: !past },
              { href: "/events?view=past", label: <><History className="size-4" aria-hidden />Өнгөрсөн</>, active: past },
            ]}
          />
        </div>
      </PageHero>

      <section className="container-x py-12 lg:py-16">
        {events.length === 0 ? (
          past ? (
            <EmptyState
              title="Өнгөрсөн арга хэмжээ одоогоор алга"
              body="Зохион байгуулагдсан арга хэмжээнүүд энд архивлагдана."
              mascot={<Dazukhan state="resting" size={120} />}
              action={<ButtonLink href="/events" size="sm" variant="secondary">Удахгүй болох арга хэмжээ</ButtonLink>}
            />
          ) : (
            <EmptyState
              title="Удахгүй болох арга хэмжээ алга"
              body="Шинэ арга хэмжээ зарлагдмагц энд гарна. Санаа байвал бидэнд хэлээрэй — дараагийн арга хэмжээг хамтдаа төлөвлөж болно."
              mascot={<Dazukhan state="resting" size={130} />}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <ButtonLink href="/feedback" size="sm" variant="accent">Санаагаа хуваалцах</ButtonLink>
                  <ButtonLink href="/opportunities" size="sm" variant="secondary">Боломжууд</ButtonLink>
                </div>
              }
            />
          )
        ) : (
          <>
            {!past && next && <NextEvent e={next} />}
            <div className="space-y-12">
              {groups.map((g) => (
                <section key={g.key} aria-labelledby={`m-${g.key}`}>
                  <h2 id={`m-${g.key}`} className="sticky top-[4.5rem] z-10 -mx-2 mb-5 bg-paper/90 px-2 py-2 text-xl font-semibold backdrop-blur">{g.label}</h2>
                  <div className="grid gap-3 lg:grid-cols-2">
                    {g.list.map((e) => <EventCard key={e.id} item={e} />)}
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}

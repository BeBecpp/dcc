import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Mail, Maximize2, MessageCircleHeart, Phone, UserRound, Users } from "lucide-react";
import { asLeaders, asStats, getEvents, getNews, getOpportunities, getProjects, getSoum, getSoums } from "@/lib/data/public";
import { SectionHeading, EmptyState, Badge } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { BrandArt } from "@/components/brand/Pattern";
import { EventCard, NewsCard, OpportunityCard, ProjectCard } from "@/components/content/Cards";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { AREA_SOURCE, nf, statNumber, toneFor } from "@/components/public/soum";
import { cn } from "@/lib/cn";

export async function generateMetadata({ params }: PageProps<"/councils/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const soum = await getSoum(slug);
  if (!soum) return { title: "Зөвлөл олдсонгүй", robots: { index: false } };
  return {
    title: soum.council_name,
    description: soum.intro ?? `${soum.name} сумын Хүүхдийн зөвлөлийн мэдээ, арга хэмжээ, төсөл, боломжууд.`,
    alternates: { canonical: `/councils/${soum.slug}` },
  };
}

function safeHttps(url: string | null) {
  return url && /^https:\/\//.test(url) ? url : null;
}

export default async function CouncilPage({ params }: PageProps<"/councils/[slug]">) {
  const { slug } = await params;
  const soum = await getSoum(slug);
  if (!soum) notFound();

  const [allSoums, news, events, projects, opportunities] = await Promise.all([
    getSoums(),
    getNews({ limit: 3, soumId: soum.id }),
    getEvents({ when: "upcoming", limit: 4, soumId: soum.id }),
    getProjects({ limit: 3, soumId: soum.id }),
    getOpportunities({ limit: 3, soumId: soum.id }),
  ]);
  const tone = toneFor(soum.slug);
  const stats = asStats(soum.stats);
  const leaders = asLeaders(soum.leadership);
  const facebook = safeHttps(soum.facebook_url);
  const hasContact = Boolean(soum.public_email || soum.public_phone || facebook);
  const hasActivity = news.items.length + events.length + projects.length + opportunities.length > 0;
  const others = allSoums.filter((s) => s.id !== soum.id);

  return (
    <>
      <section className={cn("relative overflow-hidden text-white", tone.bg)}>
        <BrandArt name="grid-gradient-outline" className="absolute -top-24 -right-40 w-[64rem] max-w-none opacity-30 mix-blend-screen" sizes="64rem" priority />
        <div className="absolute inset-0 bg-gradient-to-r from-black/25 to-transparent" />
        <div className="container-x relative py-14 lg:py-20">
          <Link href="/councils" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> Бүх сумын зөвлөл
          </Link>
          <p className="mt-10 eyebrow text-white/80">{soum.name} сум · Дархан-Уул</p>
          <h1 className="mt-4 max-w-4xl text-4xl leading-[1.05] font-semibold sm:text-5xl lg:text-6xl">{soum.council_name}</h1>
          {soum.intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90">{soum.intro}</p>}
          <dl className="mt-10 flex flex-wrap gap-3">
            {stats.map((s) => {
              const n = statNumber(s.value);
              return (
                <div key={s.label} className="rounded-2xl bg-white/15 px-5 py-4 ring-1 ring-white/20 backdrop-blur-sm">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-white/80"><Users className="size-3.5" aria-hidden />{s.label}</dt>
                  <dd className="mt-1 font-display text-3xl font-bold">{n ? nf.format(n) : s.value}</dd>
                </div>
              );
            })}
            {soum.area_km2 && (
              <div className="rounded-2xl bg-white/15 px-5 py-4 ring-1 ring-white/20 backdrop-blur-sm">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-white/80"><Maximize2 className="size-3.5" aria-hidden />Талбай</dt>
                <dd className="mt-1 font-display text-3xl font-bold">{nf.format(Number(soum.area_km2))} км²</dd>
              </div>
            )}
          </dl>
          <p className="mt-4 max-w-3xl text-xs text-white/75">
            {stats.filter((s) => s.source).map((s) => `${s.label}: ${s.source}`).join(" · ")}
            {soum.area_km2 ? `${stats.some((s) => s.source) ? " · " : ""}${AREA_SOURCE}` : ""}
          </p>
        </div>
      </section>

      {(leaders.length > 0 || hasContact) && (
        <section className="container-x grid gap-5 py-14 lg:grid-cols-2">
          {leaders.length > 0 && (
            <div className="rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-line">
              <h2 className="text-2xl font-semibold">Удирдлага</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {leaders.map((l) => (
                  <li key={`${l.role}-${l.name}`} className="flex items-center gap-3 rounded-2xl bg-paper p-4">
                    <span className={cn("grid size-11 place-items-center rounded-full", tone.soft, tone.text)}><UserRound className="size-5" aria-hidden /></span>
                    <span><span className="block font-semibold">{l.name}</span><span className="text-sm text-ink-3">{l.role}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {hasContact && (
            <div className="rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-line">
              <h2 className="text-2xl font-semibold">Холбоо барих</h2>
              <ul className="mt-5 space-y-3">
                {soum.public_email && (
                  <li><a href={`mailto:${soum.public_email}`} className="flex items-center gap-3 rounded-2xl bg-paper p-4 font-semibold hover:bg-paper-2"><Mail className={cn("size-5", tone.text)} aria-hidden />{soum.public_email}</a></li>
                )}
                {soum.public_phone && (
                  <li><a href={`tel:${soum.public_phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-3 rounded-2xl bg-paper p-4 font-semibold hover:bg-paper-2"><Phone className={cn("size-5", tone.text)} aria-hidden />{soum.public_phone}</a></li>
                )}
                {facebook && (
                  <li><a href={facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl bg-paper p-4 font-semibold hover:bg-paper-2"><svg viewBox="0 0 24 24" className="size-5 fill-[#1877f2]" aria-hidden><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.02 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.09 24 12.07Z" /></svg>Facebook хуудас</a></li>
                )}
              </ul>
            </div>
          )}
        </section>
      )}

      {hasActivity ? (
        <div className="container-x space-y-16 py-14 lg:py-20">
          {events.length > 0 && (
            <section>
              <SectionHeading eyebrow="Удахгүй" title="Арга хэмжээ" action={<ButtonLink href="/events" variant="secondary" size="sm">Бүгд</ButtonLink>} />
              <div className="mt-8 grid gap-3 lg:grid-cols-2">{events.map((e) => <EventCard key={e.id} item={e} />)}</div>
            </section>
          )}
          {news.items.length > 0 && (
            <section>
              <SectionHeading eyebrow="Мэдээлэл" title="Сумын мэдээ" action={<ButtonLink href="/news" variant="secondary" size="sm">Бүх мэдээ</ButtonLink>} />
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{news.items.map((n) => <NewsCard key={n.id} item={n} />)}</div>
            </section>
          )}
          {projects.length > 0 && (
            <section>
              <SectionHeading eyebrow="Санаачилга" title="Төслүүд" action={<ButtonLink href="/projects" variant="secondary" size="sm">Бүх төсөл</ButtonLink>} />
              <div className="mt-8 grid gap-5 md:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} item={p} />)}</div>
            </section>
          )}
          {opportunities.length > 0 && (
            <section>
              <SectionHeading eyebrow="Чамд зориулсан" title="Боломжууд" action={<ButtonLink href="/opportunities" variant="secondary" size="sm">Бүгд</ButtonLink>} />
              <div className="mt-8 grid gap-4 md:grid-cols-3">{opportunities.map((o) => <OpportunityCard key={o.id} item={o} />)}</div>
            </section>
          )}
        </div>
      ) : (
        <section className="container-x py-14 lg:py-20">
          <EmptyState
            title={`${soum.name} сумын мэдээлэл удахгүй нэмэгдэнэ`}
            body="Энэ сумын зөвлөлийн мэдээ, арга хэмжээ, төсөл, боломжууд нийтлэгдмэгц энд харагдана."
            mascot={<Dazukhan state="greeting" size={130} />}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink href="/join" size="sm" variant="accent">Гишүүн болох</ButtonLink>
                <ButtonLink href="/feedback" size="sm" variant="secondary"><MessageCircleHeart className="size-4" aria-hidden />Санал хэлэх</ButtonLink>
              </div>
            }
          />
        </section>
      )}

      <section className="container-x pb-6">
        <p className="eyebrow">Бусад сумын зөвлөлүүд</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {others.map((o) => (
            <li key={o.id}>
              <Link href={`/councils/${o.slug}`} className="group flex items-center justify-between rounded-2xl bg-white px-5 py-4 ring-1 ring-line transition hover:ring-ink-3">
                <span className="flex items-center gap-3"><span className={cn("size-3 rounded-full", toneFor(o.slug).bg)} /><span className="font-semibold">{o.name}</span></span>
                <ArrowRight className="size-4 text-ink-3 transition group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        {!soum.content_verified && <p className="mt-6"><Badge>Сумын мэдээллийг зөвлөл баталгаажуулж байна</Badge></p>}
      </section>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { formatDate, formatDateTime, formatShort, OPPORTUNITY_KIND_LABELS } from "@/lib/format";
import { mediaUrl, type EventListItem, type NewsListItem } from "@/lib/data/public";
import { Badge } from "@/components/ui/Section";
import { BrandPattern } from "@/components/brand/Pattern";
import { cn } from "@/lib/cn";

const ACCENTS = ["bg-blue", "bg-green", "bg-orange", "bg-purple", "bg-sky", "bg-red"];
function accentFor(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

function Cover({ path, alt, seed, className }: { path?: string | null; alt?: string; seed: string; className?: string }) {
  const url = mediaUrl(path);
  return (
    <div className={cn("relative overflow-hidden", className)}>
      {url ? (
        <Image src={url} alt={alt ?? ""} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
      ) : (
        <div className={cn("absolute inset-0", accentFor(seed))}>
          <BrandPattern tone="dark" className="absolute inset-0 h-full w-full opacity-60" />
        </div>
      )}
    </div>
  );
}

export function NewsCard({ item, featured = false }: { item: NewsListItem; featured?: boolean }) {
  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-30px_rgb(11_45_107/0.4)]", featured && "lg:col-span-2 lg:flex-row")}>
      <Cover path={item.cover?.path} alt={item.cover?.alt} seed={item.slug} className={cn("aspect-[16/10]", featured && "lg:aspect-auto lg:w-1/2")} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          {item.category && <Badge tone="blue">{item.category.name}</Badge>}
          {item.soum && <Badge>{item.soum.name}</Badge>}
        </div>
        <h3 className={cn("mt-4 font-semibold leading-snug", featured ? "text-2xl lg:text-3xl" : "text-xl")}>
          <Link href={`/news/${item.slug}`} className="after:absolute after:inset-0">{item.title}</Link>
        </h3>
        {item.excerpt && <p className="mt-3 line-clamp-3 text-ink-2">{item.excerpt}</p>}
        <p className="mt-auto pt-5 text-sm text-ink-3"><time dateTime={item.publish_at ?? undefined}>{formatDate(item.publish_at)}</time></p>
      </div>
    </article>
  );
}

export function EventCard({ item }: { item: EventListItem }) {
  const d = formatShort(item.starts_at);
  return (
    <article className="group relative flex gap-5 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-30px_rgb(11_45_107/0.4)]">
      <div className={cn("flex w-20 shrink-0 flex-col items-center justify-center rounded-2xl py-3 text-white", accentFor(item.slug))}>
        <span className="font-display text-3xl font-bold leading-none">{d.day}</span>
        <span className="mt-1 text-xs font-semibold uppercase">{d.month}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap gap-2">
          {item.soum && <Badge>{item.soum.name}</Badge>}
          {item.registration_enabled && <Badge tone="green">Бүртгэл нээлттэй</Badge>}
        </div>
        <h3 className="mt-2 text-lg font-semibold leading-snug">
          <Link href={`/events/${item.slug}`} className="after:absolute after:inset-0">{item.title}</Link>
        </h3>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-3">
          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" aria-hidden />{formatDateTime(item.starts_at)}</span>
          {item.location_name && <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" aria-hidden />{item.location_name}</span>}
        </div>
      </div>
    </article>
  );
}

export function OpportunityCard({ item }: { item: { slug: string; title: string; summary: string | null; kind: keyof typeof OPPORTUNITY_KIND_LABELS; deadline: string | null; soum: { name: string } | null } }) {
  return (
    <article className="group relative flex flex-col rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-30px_rgb(11_45_107/0.4)]">
      <div className="flex items-center justify-between gap-2">
        <Badge tone="orange">{OPPORTUNITY_KIND_LABELS[item.kind] ?? item.kind}</Badge>
        <ArrowUpRight className="size-5 text-ink-3 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" aria-hidden />
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-snug">
        <Link href={`/opportunities#${item.slug}`} className="after:absolute after:inset-0">{item.title}</Link>
      </h3>
      {item.summary && <p className="mt-2 line-clamp-3 text-ink-2">{item.summary}</p>}
      <p className="mt-auto flex items-center gap-1.5 pt-5 text-sm text-ink-3">
        <CalendarDays className="size-3.5" aria-hidden />
        {item.deadline ? `Эцсийн хугацаа: ${formatDate(item.deadline)}` : "Хугацаа заагаагүй"}
      </p>
    </article>
  );
}

export function ProjectCard({ item }: { item: { slug: string; title: string; summary: string | null; year: number | null; soum: { name: string } | null; cover: { path: string; alt: string } | null } }) {
  return (
    <article className="group relative overflow-hidden rounded-[var(--radius-card)] bg-blue-night text-white">
      <Cover path={item.cover?.path} alt={item.cover?.alt} seed={item.slug} className="aspect-[4/3] opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-t from-blue-night via-blue-night/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6">
        <div className="flex gap-2 text-xs font-semibold text-white/80">
          {item.year && <span>{item.year}</span>}
          {item.soum && <span>· {item.soum.name}</span>}
        </div>
        <h3 className="mt-2 text-xl font-semibold leading-snug">
          <Link href={`/projects#${item.slug}`} className="after:absolute after:inset-0">{item.title}</Link>
        </h3>
        {item.summary && <p className="mt-2 line-clamp-2 text-sm text-white/80">{item.summary}</p>}
      </div>
    </article>
  );
}

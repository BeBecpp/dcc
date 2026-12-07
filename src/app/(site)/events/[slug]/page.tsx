import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, Hourglass, LogIn, MapPin, TimerOff, Ticket, Users } from "lucide-react";
import { getEvent, getFlags, mediaUrl } from "@/lib/data/public";
import { getSessionUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, formatShort } from "@/lib/format";
import { plainText } from "@/lib/security/sanitize";
import { SITE_URL } from "@/lib/supabase/public-env";
import { Badge } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { BrandPattern } from "@/components/brand/Pattern";
import { RichText } from "@/components/public/RichText";
import { ShareLinks } from "@/components/public/ShareLinks";
import { EventRegistrationForm } from "@/components/public/EventRegistrationForm";

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: "Арга хэмжээ олдсонгүй", robots: { index: false } };
  const description = event.summary || plainText(event.body_html ?? "", 180) || undefined;
  const cover = mediaUrl(event.cover?.path);
  return {
    title: event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: { type: "website", title: event.title, description, url: `/events/${event.slug}`, ...(cover ? { images: [{ url: cover, alt: event.cover?.alt || event.title }] } : {}) },
  };
}

type RegStatus = "confirmed" | "waitlisted" | "cancelled" | null;

/** Request-time view of the event's schedule (mirrors the checks in register_for_event). */
function timing(e: { starts_at: string; ends_at: string | null; registration_opens_at: string | null; registration_deadline: string | null }) {
  const now = Date.now();
  const starts = new Date(e.starts_at).getTime();
  return {
    isPast: (e.ends_at ? new Date(e.ends_at).getTime() : starts) < now,
    notYetOpen: e.registration_opens_at ? new Date(e.registration_opens_at).getTime() > now : false,
    deadlinePassed: (e.registration_deadline ? new Date(e.registration_deadline).getTime() < now : false) || starts < now,
  };
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const supabase = await createClient();
  const [flags, user, availability] = await Promise.all([
    getFlags(),
    getSessionUser(),
    supabase.rpc("event_availability", { p_event: event.id }).then(({ data }) => data?.[0] ?? null),
  ]);
  let status: RegStatus = null;
  if (user) {
    const { data } = await supabase.from("event_registrations").select("status").eq("event_id", event.id).eq("user_id", user.id).maybeSingle();
    status = data?.status ?? null;
  }

  const { isPast, notYetOpen, deadlinePassed } = timing(event);
  const onlineOn = flags.event_registration === true;
  const open = event.registration_enabled && onlineOn && !notYetOpen && !deadlinePassed;
  const capacity = availability?.capacity ?? event.capacity;
  const confirmed = availability?.confirmed ?? 0;
  const waitlisted = availability?.waitlisted ?? 0;
  const remaining = capacity !== null && capacity !== undefined ? Math.max(0, capacity - confirmed) : null;
  const full = remaining === 0;
  const cover = mediaUrl(event.cover?.path);
  const d = formatShort(event.starts_at);
  const hasActive = status === "confirmed" || status === "waitlisted";

  return (
    <article>
      <header className="relative overflow-hidden bg-blue-deep text-white">
        {cover ? (
          <>
            <Image src={cover} alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-deep via-blue-deep/70 to-blue-deep/30" />
          </>
        ) : (
          <BrandPattern tone="dark" />
        )}
        <div className="container-x relative pt-10 pb-14 lg:pt-14 lg:pb-20">
          <Link href={isPast ? "/events?view=past" : "/events"} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> Бүх арга хэмжээ
          </Link>
          <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end">
            <div className="flex w-28 shrink-0 flex-col items-center rounded-3xl bg-orange py-4 text-ink shadow-xl">
              <span className="font-display text-5xl leading-none font-bold">{d.day}</span>
              <span className="mt-1 text-sm font-semibold">{d.month}</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                {event.soum && <Link href={`/councils/${event.soum.slug}`}><Badge className="bg-white/15 text-white">{event.soum.name} сум</Badge></Link>}
                {isPast && <Badge className="bg-white/15 text-white">Болж өнгөрсөн</Badge>}
                {!isPast && open && <Badge className="bg-green text-white">Бүртгэл нээлттэй</Badge>}
              </div>
              <h1 className="mt-4 max-w-4xl text-3xl leading-[1.1] font-semibold sm:text-5xl">{event.title}</h1>
              {event.summary && <p className="mt-4 max-w-3xl text-lg text-white/80">{event.summary}</p>}
            </div>
          </div>
        </div>
      </header>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:py-16">
        <div className="min-w-0">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue/10 text-blue"><CalendarDays className="size-5" aria-hidden /></span>
              <div><dt className="text-sm text-ink-3">Огноо</dt><dd className="font-semibold">{formatDate(event.starts_at)}</dd></div>
            </div>
            <div className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-green/12 text-green-ink"><Clock className="size-5" aria-hidden /></span>
              <div><dt className="text-sm text-ink-3">Цаг</dt><dd className="font-semibold">{formatDateTime(event.starts_at)}{event.ends_at && <> — {formatDateTime(event.ends_at)}</>}</dd></div>
            </div>
            {event.location_name && (
              <div className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange/15 text-orange-ink"><MapPin className="size-5" aria-hidden /></span>
                <div><dt className="text-sm text-ink-3">Байршил</dt><dd className="font-semibold">{event.location_name}</dd></div>
              </div>
            )}
            {event.registration_enabled && event.registration_deadline && (
              <div className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-purple/10 text-purple"><Hourglass className="size-5" aria-hidden /></span>
                <div><dt className="text-sm text-ink-3">Бүртгэлийн эцсийн хугацаа</dt><dd className="font-semibold">{formatDateTime(event.registration_deadline)}</dd></div>
              </div>
            )}
          </dl>

          <div className="mt-12">
            <RichText html={event.body_html} className="max-w-[70ch] text-[1.1rem]" />
          </div>

          <div className="mt-12 rounded-[var(--radius-card)] bg-paper-2 p-6">
            <p className="eyebrow">Хуваалцах</p>
            <div className="mt-3"><ShareLinks url={`${SITE_URL}/events/${event.slug}`} title={event.title} /></div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start" aria-labelledby="reg-h">
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_-40px_rgb(11_45_107/0.4)] ring-1 ring-line">
            <div className="flex items-center gap-3 bg-paper-2 px-6 py-5">
              <Ticket className="size-6 text-orange-ink" aria-hidden />
              <h2 id="reg-h" className="text-xl font-semibold">Бүртгэл</h2>
            </div>
            <div className="space-y-5 p-6">
              {capacity !== null && capacity !== undefined && event.registration_enabled && (
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm text-ink-3"><Users className="size-4" aria-hidden />Суудал</span>
                    <span className="font-display text-lg font-semibold tabular-nums">{confirmed} / {capacity}</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-paper-2" role="progressbar" aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={confirmed} aria-label="Бүртгэгдсэн суудал">
                    <div className={full ? "h-full rounded-full bg-orange" : "h-full rounded-full bg-green"} style={{ width: `${Math.min(100, capacity ? (confirmed / capacity) * 100 : 0)}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-ink-2">
                    {full ? (event.waitlist_enabled ? "Суудал дүүрсэн — хүлээлгийн жагсаалт нээлттэй." : "Суудал дүүрсэн.") : `${remaining} суудал үлдсэн.`}
                    {waitlisted > 0 && ` Хүлээлгэнд: ${waitlisted}.`}
                  </p>
                </div>
              )}

              {isPast ? (
                <Notice icon={<TimerOff className="size-5" aria-hidden />} title="Арга хэмжээ болж өнгөрсөн" body="Дараагийн арга хэмжээнүүдийг арга хэмжээний хуудаснаас үзээрэй." />
              ) : !event.registration_enabled ? (
                <Notice title="Онлайн бүртгэл шаардлагагүй" body="Энэ арга хэмжээнд урьдчилан онлайнаар бүртгүүлэх шаардлагагүй. Дэлгэрэнгүйг зохион байгуулагчаас лавлаарай." />
              ) : !onlineOn && !hasActive ? (
                <Notice title="Онлайн бүртгэл түр хаалттай" body="Онлайн бүртгэл одоогоор идэвхгүй байна. Удахгүй нээгдэнэ." />
              ) : notYetOpen && !hasActive ? (
                <Notice icon={<Hourglass className="size-5" aria-hidden />} title="Бүртгэл удахгүй нээгдэнэ" body={`Бүртгэл ${formatDateTime(event.registration_opens_at)}-д нээгдэнэ.`} />
              ) : deadlinePassed && !hasActive ? (
                <Notice icon={<TimerOff className="size-5" aria-hidden />} title="Бүртгэл хаагдсан" body="Бүртгэлийн хугацаа дууссан байна." />
              ) : !user ? (
                <div className="space-y-3">
                  <p className="text-ink-2">Бүртгүүлэхийн тулд өөрийн бүртгэлээр нэвтэрнэ үү.</p>
                  <ButtonLink href={`/login?next=${encodeURIComponent(`/events/${event.slug}`)}`} size="lg" variant="accent" className="w-full"><LogIn className="size-5" aria-hidden />Нэвтэрч бүртгүүлэх</ButtonLink>
                  <p className="text-center text-sm text-ink-3">Бүртгэл байхгүй юу? <Link href="/register" className="font-semibold text-blue hover:underline">Бүртгэл үүсгэх</Link></p>
                </div>
              ) : (
                <EventRegistrationForm eventId={event.id} slug={event.slug} status={status} open={open} willWaitlist={full && event.waitlist_enabled} />
              )}
            </div>
          </div>
          <p className="mt-4 px-2 text-xs leading-relaxed text-ink-3">Бүртгэлд зөвхөн таны бүртгэлийн мэдээлэл ашиглагдана. Оролцогчдын жагсаалт олон нийтэд харагдахгүй.</p>
        </aside>
      </div>
    </article>
  );
}

function Notice({ title, body, icon }: { title: string; body: string; icon?: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-paper p-4">
      {icon && <span className="mt-0.5 text-ink-3">{icon}</span>}
      <div><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-ink-2">{body}</p></div>
    </div>
  );
}

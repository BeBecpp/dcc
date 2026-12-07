import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarHeart, HandHeart, MessageCircleHeart, Phone, ShieldCheck, Sparkles, UserPlus, Vote } from "lucide-react";
import { getEvents, getNews, getOpportunities, getProjects, getSettings, getSoums, asStats } from "@/lib/data/public";
import { SITE, EMERGENCY } from "@/lib/site";
import { PHOTOS, GALLERY } from "@/lib/photos";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading, EmptyState } from "@/components/ui/Section";
import { BrandArt, BrandRule } from "@/components/brand/Pattern";
import { HeroArt } from "@/components/home/HeroArt";
import { Reveal } from "@/components/home/Reveal";
import { CountUp } from "@/components/home/CountUp";
import { Marquee } from "@/components/home/Marquee";
import { DarkhanMap, type MapSoum } from "@/components/map/DarkhanMap";
import { EventCard, NewsCard, OpportunityCard, ProjectCard } from "@/components/content/Cards";
import { Dazukhan, MASCOT_NAME } from "@/components/mascot/Dazukhan";

function toNumber(v: string | undefined) {
  if (!v) return null;
  const n = Number(v.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : null;
}

const ACTIONS = [
  { href: "/join", icon: UserPlus, title: "Гишүүн болох", body: "Өргөдлөө онлайнаар илгээж, зөвлөлийн нэг хэсэг болоорой.", tone: "bg-orange text-ink" },
  { href: "/events", icon: CalendarHeart, title: "Арга хэмжээнд оролцох", body: "Сургалт, хурал, аян, уулзалтад бүртгүүлээрэй.", tone: "bg-green text-white" },
  { href: "/feedback", icon: MessageCircleHeart, title: "Санал хэлэх", body: "Санаа, санал, гомдлоо нэрээ нууцлан илгээж болно.", tone: "bg-blue text-white" },
  { href: "/help", icon: HandHeart, title: "Тусламж авах", body: "Хүндрэлтэй үед хаана, хэнд хандахаа мэдэж аваарай.", tone: "bg-purple text-white" },
];

const STEPS = [
  { n: "01", title: "Өргөдөл илгээх", body: "Нэр, насны бүлэг, сум, сонирхлоо бичээд илгээнэ. Регистр, гэрийн хаяг асуухгүй." },
  { n: "02", title: "Хянан шийдвэрлэх", body: "Зөвлөлийн зохицуулагч өргөдлийг хянаж, шийдвэрийг таны хуудсанд мэдэгдэнэ." },
  { n: "03", title: "Оролцож эхлэх", body: "Арга хэмжээ, төсөл, хэлэлцүүлэгт оролцож, дуу хоолойгоо хүргэнэ." },
];

export default async function HomePage() {
  const [soums, settings, events, news, opportunities, projects] = await Promise.all([
    getSoums(), getSettings(), getEvents({ when: "upcoming", limit: 4 }), getNews({ limit: 5 }), getOpportunities({ limit: 3 }), getProjects({ limit: 3 }),
  ]);
  const aimag = asStats(settings["aimag.stats"]);
  const population = toNumber(aimag[0]?.value);
  const mapSoums: MapSoum[] = soums.map((s) => ({
    slug: s.slug, name: s.name, councilName: s.council_name, intro: s.intro,
    population: toNumber(asStats(s.stats)[0]?.value), areaKm2: s.area_km2 ? Number(s.area_km2) : null,
  }));

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <BrandArt name="grid-gradient-outline" priority className="absolute -top-24 -right-40 w-[70rem] max-w-none opacity-[0.22]" sizes="70rem" />
        <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-paper/40 to-paper" />
        <div className="container-x relative grid items-center gap-12 pt-10 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-16 lg:pb-24">
          <div className="animate-rise">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink-2 shadow-sm ring-1 ring-line">
              <span className="relative flex size-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-green" /></span>
              Дархан-Уул аймгийн Хүүхдийн Зөвлөл
            </div>
            <h1 className="mt-6 text-[2.6rem] leading-[1.02] font-bold tracking-tight text-ink sm:text-6xl xl:text-7xl">
              Чиний <span className="relative whitespace-nowrap text-blue">дуу хоолой<svg aria-hidden viewBox="0 0 300 20" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none"><path d="M4 14 C 80 4, 200 4, 296 12" stroke="#f5841c" strokeWidth="7" fill="none" strokeLinecap="round" /></svg></span>.
              <br />Бидний ирээдүй.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-2 sm:text-xl">{SITE.description}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/join" variant="accent" size="lg">Гишүүн болох <ArrowRight className="size-5" aria-hidden /></ButtonLink>
              <ButtonLink href="/councils" variant="secondary" size="lg">Сумын зөвлөлүүд</ButtonLink>
            </div>
            <Image src="/brand/slogan.png" alt={SITE.slogan} width={1400} height={268} className="mt-10 h-auto w-64 sm:w-72" />
          </div>
          <HeroArt />
        </div>
      </section>

      <Marquee items={["Тэгш оролцоо", "Хүүхдийн эрх", "Манлайлал", "Нөхөрлөл", "Сонсогдох эрх", "Хязгааргүй боломж"]} />

      {/* ACTIONS */}
      <section className="container-x py-20 lg:py-28">
        <SectionHeading eyebrow="Оролцох" title={<>Чи юу хийж <span className="text-orange-ink">чадах вэ?</span></>} intro="Хүүхэд бүр өөрт хамаатай асуудлаар үзэл бодлоо илэрхийлэх эрхтэй. Эндээс эхлээрэй." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIONS.map((a, i) => (
            <Reveal key={a.href} delay={i * 0.06}>
              <Link href={a.href} className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(11_45_107/0.45)]">
                <span className={`grid size-14 place-items-center rounded-2xl ${a.tone} transition duration-300 group-hover:scale-110 group-hover:rotate-[-6deg]`}>
                  <a.icon className="size-7" aria-hidden />
                </span>
                <h3 className="mt-6 text-xl font-semibold">{a.title}</h3>
                <p className="mt-2 text-ink-2">{a.body}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 font-semibold text-blue">Эхлэх <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* STATS + MAP */}
      <section className="relative overflow-hidden bg-blue-night py-20 text-white lg:py-28">
        <BrandArt name="grid-outline" className="absolute -bottom-40 -left-40 w-[60rem] max-w-none opacity-[0.08] invert" sizes="60rem" />
        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
            <div>
              <div className="mb-4 flex items-center gap-3"><BrandRule className="w-10" /><p className="eyebrow text-white/70">Дархан-Уул аймаг</p></div>
              <h2 className="text-3xl leading-[1.1] font-semibold sm:text-4xl lg:text-5xl">Дөрвөн сум. Нэг зөвлөл.</h2>
              <p className="mt-4 max-w-lg text-lg text-white/75">Сум бүрт Хүүхдийн зөвлөл ажиллаж, аймгийн зөвлөлтэй хамтран хүүхдийн дуу хоолойг шийдвэр гаргагчдад хүргэдэг.</p>
            </div>
            <dl className="grid grid-cols-3 gap-3">
              {aimag.map((s) => {
                const n = toNumber(s.value);
                return (
                  <div key={s.label} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                    <dt className="text-xs font-semibold text-white/60">{s.label}</dt>
                    <dd className="mt-2 font-display text-3xl font-bold sm:text-4xl">{n !== null ? <CountUp value={n} /> : s.value}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
          {population && <p className="mt-3 text-right text-xs text-white/50">Эх сурвалж: {aimag[0]?.source}</p>}
          <div className="mt-14 rounded-[2rem] bg-paper p-6 text-ink sm:p-10">
            <DarkhanMap soums={mapSoums} populationSource="Хүн амын тоо: Үндэсний статистикийн хороо, 1212.mn (2025)" />
          </div>
        </div>
      </section>

      {/* EVENTS + OPPORTUNITIES */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <SectionHeading eyebrow="Удахгүй" title="Арга хэмжээ" action={<ButtonLink href="/events" variant="secondary" size="sm">Бүгдийг харах</ButtonLink>} />
            <div className="mt-8 grid gap-3">
              {events.length ? events.map((e) => <EventCard key={e.id} item={e} />) : (
                <EmptyState title="Удахгүй болох арга хэмжээ алга" body="Шинэ арга хэмжээ зарлагдмагц энд гарна. Гишүүн болвол мэдэгдэл авна." mascot={<Dazukhan state="resting" size={110} />} action={<ButtonLink href="/join" size="sm" variant="accent">Гишүүн болох</ButtonLink>} />
              )}
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Чамд зориулсан" title="Боломжууд" action={<ButtonLink href="/opportunities" variant="secondary" size="sm">Бүгд</ButtonLink>} />
            <div className="mt-8 grid gap-3">
              {opportunities.length ? opportunities.map((o) => <OpportunityCard key={o.id} item={o} />) : (
                <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-blue to-blue-deep p-8 text-white">
                  <BrandArt name="block-gradient-outline" className="absolute -right-10 -bottom-6 w-[28rem] max-w-none opacity-30" sizes="28rem" />
                  <Sparkles className="relative size-8 text-orange" aria-hidden />
                  <h3 className="relative mt-4 text-2xl font-semibold">Сургалт, тэтгэлэг, сайн дурын ажил</h3>
                  <p className="relative mt-2 text-white/80">Хүүхэд, өсвөр үеийнхэнд зориулсан боломжуудыг зөвлөл энд нэгтгэн зарлана.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PHOTO WALL */}
      <section className="overflow-hidden pb-20 lg:pb-28">
        <div className="container-x">
          <SectionHeading eyebrow="Мөчүүд" title={<>Бид <span className="text-green-ink">хамтдаа</span> хийдэг</>} intro="Зөвлөлийн гишүүдийн оролцсон арга хэмжээ, хурал, цуглаанаас." />
        </div>
        <div className="mt-12 flex gap-4 overflow-x-auto px-[max(1.25rem,calc((100vw-90rem)/2+3rem))] pb-4 [scrollbar-width:thin] snap-x snap-mandatory">
          {GALLERY.map((p, i) => (
            <figure key={p.src} className={`relative shrink-0 snap-start overflow-hidden rounded-[1.5rem] bg-paper-2 ${i % 3 === 0 ? "w-[22rem] sm:w-[30rem]" : "w-[17rem] sm:w-[22rem]"}`}>
              <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="30rem" className="aspect-[4/3] h-full w-full object-cover transition duration-700 hover:scale-105" />
            </figure>
          ))}
        </div>
      </section>

      {/* NEWS */}
      <section className="bg-paper-2 py-20 lg:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Мэдээлэл" title="Сүүлийн мэдээ" action={<ButtonLink href="/news" variant="secondary" size="sm">Бүх мэдээ</ButtonLink>} />
          {news.items.length ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {news.items.map((n, i) => <NewsCard key={n.id} item={n} featured={i === 0} />)}
            </div>
          ) : (
            <div className="mt-10"><EmptyState title="Мэдээ удахгүй нийтлэгдэнэ" body="Зөвлөлийн шинэ мэдээ, зарлал энд гарна." mascot={<Dazukhan state="thinking" size={110} />} /></div>
          )}
        </div>
      </section>

      {/* HOW TO JOIN */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(11_45_107/0.5)]">
              <Image src={PHOTOS.leaders.src} alt={PHOTOS.leaders.alt} width={PHOTOS.leaders.w} height={PHOTOS.leaders.h} sizes="(min-width:1024px) 45vw, 100vw" className="aspect-[4/3] h-auto w-full object-cover" />
            </div>
            <div className="absolute -right-3 -bottom-6 hidden rounded-2xl bg-white p-4 shadow-xl ring-1 ring-line sm:block">
              <BrandArt name="strip-color" className="h-8 w-auto" sizes="240px" />
            </div>
          </Reveal>
          <div>
            <SectionHeading eyebrow="Гишүүнчлэл" title="Гурван алхмаар нэгдээрэй" />
            <ol className="mt-10 space-y-4">
              {STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.08}>
                  <li className="flex gap-5 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
                    <span className="font-display text-3xl font-bold text-orange">{s.n}</span>
                    <div><h3 className="text-lg font-semibold">{s.title}</h3><p className="mt-1 text-ink-2">{s.body}</p></div>
                  </li>
                </Reveal>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/join" variant="primary" size="lg">Өргөдөл өгөх <ArrowRight className="size-5" aria-hidden /></ButtonLink>
              <ButtonLink href="/login" variant="ghost" size="lg">Би гишүүн — нэвтрэх</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECTS (only when published) */}
      {projects.length > 0 && (
        <section className="container-x pb-20 lg:pb-28">
          <SectionHeading eyebrow="Санаачилга" title="Төслүүд" action={<ButtonLink href="/projects" variant="secondary" size="sm">Бүх төсөл</ButtonLink>} />
          <div className="mt-10 grid gap-5 md:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} item={p} />)}</div>
        </section>
      )}

      {/* RIGHTS */}
      <section className="relative overflow-hidden bg-orange py-20 lg:py-24">
        <BrandArt name="grid-outline" className="absolute -top-20 -right-20 w-[50rem] max-w-none opacity-25" sizes="50rem" />
        <div className="container-x relative grid gap-10 lg:grid-cols-[auto_1fr] lg:items-center">
          <Vote className="size-16 text-ink" aria-hidden />
          <blockquote>
            <p className="max-w-4xl font-display text-2xl leading-snug font-semibold text-ink sm:text-3xl lg:text-4xl">
              “Хүүхэд өөрт нь хамаатай бүх асуудлаар үзэл бодлоо чөлөөтэй илэрхийлэх эрхтэй бөгөөд түүний үзэл бодлыг анхааралтай авч үзнэ.”
            </p>
            <footer className="mt-5 font-semibold text-ink/80">НҮБ-ын Хүүхдийн эрхийн тухай конвенц, 12 дугаар зүйлийн агуулгаас</footer>
          </blockquote>
        </div>
      </section>

      {/* HELP + ASSISTANT */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="relative overflow-hidden rounded-[2rem] bg-blue-deep p-8 text-white sm:p-10">
            <ShieldCheck className="size-10 text-green" aria-hidden />
            <h2 className="mt-5 text-3xl font-semibold">Тусламж хэрэгтэй юу?</h2>
            <p className="mt-3 max-w-lg text-white/80">Хэрэв чи эсвэл өөр хүүхэд аюулд орсон бол шууд залгаарай. Энэ вэбсайт яаралтай тусламжийн үйлчилгээ биш.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[EMERGENCY.child, EMERGENCY.police].map((e) => (
                <a key={e.number} href={`tel:${e.number}`} className="group flex items-center gap-4 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/15">
                  <span className="grid size-12 place-items-center rounded-full bg-white text-blue-deep"><Phone className="size-5" aria-hidden /></span>
                  <span><span className="block font-display text-3xl font-bold">{e.number}</span><span className="text-sm text-white/75">{e.label}</span></span>
                </a>
              ))}
            </div>
            <Link href="/help" className="mt-6 inline-flex items-center gap-1.5 font-semibold text-white underline-offset-4 hover:underline">Дэлгэрэнгүй мэдээлэл <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky/20 via-white to-orange/10 p-8 ring-1 ring-line sm:p-10">
            <h2 className="text-3xl font-semibold">{MASCOT_NAME}-аас асуугаарай</h2>
            <p className="mt-3 text-ink-2">Зөвлөлийн маскот {MASCOT_NAME} сайтын мэдээллээс хайж, асуултад чинь монгол хэлээр хариулна.</p>
            <p className="mt-2 text-sm text-ink-3">Хувийн мэдээллээ бүү бичээрэй.</p>
            <div className="mt-auto flex items-end justify-between pt-6">
              <a href="#assistant" data-open-assistant className="inline-flex h-12 items-center gap-2 rounded-full bg-blue px-6 font-semibold text-white hover:bg-blue-deep">Яриа эхлүүлэх</a>
              <Dazukhan state="idle" size={170} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

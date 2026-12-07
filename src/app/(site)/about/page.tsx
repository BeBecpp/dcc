import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ear, HandHeart, Lightbulb, Megaphone, MessageCircleHeart, Scale, ShieldCheck, Sprout, Sparkles, UserPlus, CalendarHeart, Users, Info } from "lucide-react";
import { asStats, getSettings, getSoums } from "@/lib/data/public";
import { SITE } from "@/lib/site";
import { PHOTOS, GALLERY } from "@/lib/photos";
import { SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { BrandArt, BrandRule } from "@/components/brand/Pattern";
import { Reveal } from "@/components/home/Reveal";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { nf, statNumber, toneFor } from "@/components/public/soum";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Бидний тухай",
  description: "Хүүхдийн зөвлөл гэж юу вэ, хүүхдийн оролцооны зарчмууд, Дархан-Уул аймгийн сумдын зөвлөлүүд ба хэрхэн нэгдэх тухай.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  { icon: Scale, article: "2 дугаар зүйл", title: "Ялгаварлан гадуурхахгүй байх", body: "Хүүхэд бүр гарал, хүйс, хэл, чадвар, амьдралын нөхцөлөөс үл хамааран ижил эрхтэй.", tone: "bg-blue text-white" },
  { icon: ShieldCheck, article: "3 дугаар зүйл", title: "Хүүхдийн язгуур ашиг сонирхлыг дээдлэх", body: "Хүүхдэд хамаатай аливаа шийдвэрт тэдний сайн сайхныг нэн тэргүүнд авч үзнэ.", tone: "bg-green text-white" },
  { icon: Sprout, article: "6 дугаар зүйл", title: "Амьд явах, өсч хөгжих эрх", body: "Хүүхэд бүр аюулгүй орчинд өсч, бүрэн чадавхаараа хөгжих эрхтэй.", tone: "bg-orange text-ink" },
  { icon: Ear, article: "12 дугаар зүйл", title: "Хүүхдийн үзэл бодлыг хүндэтгэх", body: "Хүүхэд өөрт нь хамаатай асуудлаар санал бодлоо чөлөөтэй илэрхийлж, тэр нь анхааралтай сонсогдох ёстой.", tone: "bg-purple text-white" },
];

const LUNDY = [
  { icon: Sparkles, title: "Орон зай", body: "Хүүхэд айж эмээлгүй, аюулгүй орчинд санаагаа хэлэх боломжтой байх.", site: "Хувийн мэдээллийг хамгийн бага цуглуулдаг, аюулгүй сайт" },
  { icon: Megaphone, title: "Дуу хоолой", body: "Санал бодлоо өөрт тохирсон хэлбэрээр илэрхийлэхэд дэмжлэг авах.", site: "Нэрээ нууцлан санал илгээх маягт" },
  { icon: Users, title: "Сонсогч", body: "Хүүхдийн санал шийдвэр гаргах эрхтэй хүмүүст хүрэх.", site: "Санал бүрийг зөвлөлийн хариуцсан хүн хянана" },
  { icon: Lightbulb, title: "Нөлөө", body: "Санал хэрхэн тусгагдсаныг хүүхдэд эргэж мэдээлэх.", site: "Мөрдөх кодоор хариугаа шалгах боломж" },
];

const INVOLVE = [
  { href: "/join", icon: UserPlus, title: "Гишүүн болох", body: "Өргөдлөө онлайнаар илгээж, сумынхаа зөвлөлд нэгдээрэй.", tone: "bg-orange text-ink" },
  { href: "/events", icon: CalendarHeart, title: "Арга хэмжээнд ирэх", body: "Сургалт, хэлэлцүүлэг, аянд оролцоорой.", tone: "bg-green text-white" },
  { href: "/feedback", icon: MessageCircleHeart, title: "Санал хэлэх", body: "Санаа, санал, гомдлоо нэрээ нууцлан илгээ.", tone: "bg-blue text-white" },
  { href: "/opportunities", icon: HandHeart, title: "Боломж олох", body: "Сайн дурын ажил, төслийн дуудлагуудтай танилц.", tone: "bg-purple text-white" },
];

export default async function AboutPage() {
  const [soums, settings] = await Promise.all([getSoums(), getSettings()]);
  const aimag = asStats(settings["aimag.stats"]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-paper-2">
        <BrandArt name="grid-gradient-outline" className="absolute -top-24 -right-40 w-[64rem] max-w-none opacity-[0.18]" sizes="64rem" priority />
        <div className="container-x relative grid items-center gap-12 py-16 lg:grid-cols-[1fr_1.05fr] lg:py-24">
          <div className="animate-rise">
            <div className="mb-5 flex items-center gap-3"><BrandRule className="w-10" /><p className="eyebrow">Бидний тухай</p></div>
            <h1 className="text-4xl leading-[1.04] font-bold sm:text-6xl">
              Хүүхэд бүрийн <span className="text-blue">дуу хоолой</span> чухал.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 sm:text-xl">{SITE.name} нь хүүхдүүд өөрт хамаатай асуудлаар мэдээлэл авч, санал бодлоо илэрхийлж, шийдвэр гаргах үйл явцад оролцох орон зай юм.</p>
            <Image src="/brand/slogan.png" alt={SITE.slogan} width={1400} height={268} className="mt-9 h-auto w-64 sm:w-80" />
          </div>
          <div className="relative grid grid-cols-6 grid-rows-6 gap-3 sm:gap-4">
            <div className="col-span-4 row-span-4 overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(11_45_107/0.55)]">
              <Image src={PHOTOS.hearts.src} alt={PHOTOS.hearts.alt} width={PHOTOS.hearts.w} height={PHOTOS.hearts.h} priority sizes="(min-width:1024px) 34vw, 66vw" className="h-full w-full object-cover" />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-[1.5rem]">
              <Image src={PHOTOS.posters.src} alt={PHOTOS.posters.alt} width={PHOTOS.posters.w} height={PHOTOS.posters.h} sizes="(min-width:1024px) 17vw, 33vw" className="h-full w-full object-cover" />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-[1.5rem]">
              <Image src={PHOTOS.camp.src} alt={PHOTOS.camp.alt} width={PHOTOS.camp.w} height={PHOTOS.camp.h} sizes="(min-width:1024px) 17vw, 33vw" className="h-full w-full object-cover" />
            </div>
            <div className="col-span-4 row-span-2 overflow-hidden rounded-[1.5rem]">
              <Image src={PHOTOS.peer.src} alt={PHOTOS.peer.alt} width={PHOTOS.peer.w} height={PHOTOS.peer.h} sizes="(min-width:1024px) 34vw, 66vw" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
        <div aria-hidden className="absolute right-0 bottom-0 left-0 flex h-1.5">
          <span className="flex-1 bg-green" /><span className="flex-1 bg-orange" /><span className="flex-1 bg-blue" /><span className="flex-1 bg-purple" /><span className="flex-1 bg-red" /><span className="flex-1 bg-sky" />
        </div>
      </section>

      {/* WHAT IS A CHILDREN'S COUNCIL */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div>
            <SectionHeading eyebrow="Үндсэн ойлголт" title={<>Хүүхдийн зөвлөл <span className="text-orange-ink">гэж юу вэ?</span></>} />
            <div className="prose-council mt-6 max-w-none text-lg">
              <p>Хүүхдийн зөвлөл бол хүүхдүүд сайн дурын үндсэн дээр нэгдэж, өөрсдөд нь хамаатай асуудлыг хэлэлцэж, санал бодлоо шийдвэр гаргагчдад хүргэдэг хүүхдийн оролцооны байгууллага юм.</p>
              <p>Энд хүүхдүүд хоорондоо суралцаж, манлайлах ур чадвар эзэмшиж, сургууль, сум, аймагтаа эерэг өөрчлөлт хийх санаачилга гаргадаг.</p>
            </div>
          </div>
          <Reveal>
            <figure className="relative overflow-hidden rounded-[2rem] bg-blue-deep p-8 text-white sm:p-10">
              <BrandArt name="block-gradient-outline" className="absolute -right-16 -bottom-10 w-[30rem] max-w-none opacity-25" sizes="30rem" />
              <p className="relative eyebrow text-white/60">Хуулинд</p>
              <blockquote className="relative mt-4 font-display text-xl leading-snug font-semibold sm:text-2xl">
                “…хүүхэд өөрт хамаарах асуудлаар шийдвэр гаргах, үнэлэлт, дүгнэлт өгөхөд оролцох, үзэл бодол, саналаа илэрхийлэх…”
              </blockquote>
              <figcaption className="relative mt-5 text-sm text-white/70">Хүүхдийн эрхийн тухай хууль (2016), 8 дугаар зүйлийн 8.1.2</figcaption>
            </figure>
            <div className="mt-4 flex gap-4 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
              <Info className="size-6 shrink-0 text-blue" aria-hidden />
              <p className="text-ink-2"><strong className="text-ink">Андуурч болохгүй:</strong> «Хүүхдийн зөвлөл» бол хүүхдүүдийн өөрсдийн нэгдэл. Харин «Хүүхдийн төлөө зөвлөл» нь Ерөнхий сайд, Засаг дарга нараар ахлуулдаг насанд хүрэгчдийн зөвлөл юм.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CRC PRINCIPLES */}
      <section className="bg-paper-2 py-20 lg:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="НҮБ-ын Хүүхдийн эрхийн тухай конвенц" title="Бидний баримтлах дөрвөн зарчим" intro="Конвенцийн ерөнхий зарчмууд нь хүүхдийн оролцооны үндэс суурь юм." />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.06} className="h-full">
                <div className="group flex h-full flex-col rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(11_45_107/0.45)]">
                  <span className={cn("grid size-14 place-items-center rounded-2xl transition duration-300 group-hover:rotate-[-6deg]", p.tone)}><p.icon className="size-7" aria-hidden /></span>
                  <p className="mt-6 text-xs font-semibold text-ink-3">{p.article}</p>
                  <h3 className="mt-1 text-lg font-semibold leading-snug">{p.title}</h3>
                  <p className="mt-2 text-ink-2">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LUNDY MODEL */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <SectionHeading eyebrow="Утга учиртай оролцоо" title={<>Сонсох нь <span className="text-green-ink">эхлэл</span> төдий</>} intro="НҮБ-ын Хүүхдийн сан болон Европын холбооны ашигладаг Лундигийн загвараар бол бодит оролцоо дөрвөн алхамтай. Энэ вэбсайтын боломжууд эдгээр алхамд тулгуурласан." />
            <div className="mt-8 hidden lg:block"><Dazukhan state="listening" size={190} /></div>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2">
            {LUNDY.map((l, i) => (
              <Reveal key={l.title} delay={i * 0.06} className="h-full">
                <li className="flex h-full flex-col rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
                  <div className="flex items-center justify-between">
                    <l.icon className="size-7 text-blue" aria-hidden />
                    <span className="font-display text-3xl font-bold text-paper-3">0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold">{l.title}</h3>
                  <p className="mt-2 text-ink-2">{l.body}</p>
                  <p className="mt-auto pt-4 text-sm font-semibold text-green-ink">↳ {l.site}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* SLOGAN */}
      <section className="relative overflow-hidden bg-orange py-20 lg:py-24">
        <BrandArt name="grid-outline" className="absolute -top-20 -right-20 w-[50rem] max-w-none opacity-25" sizes="50rem" />
        <div className="container-x relative text-center">
          <p className="eyebrow text-ink/70">Бидний уриа</p>
          <p className="mx-auto mt-5 max-w-4xl font-display text-4xl leading-tight font-bold text-ink sm:text-6xl">{SITE.slogan}</p>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-ink/80">Хүүхэд бүр — хаана амьдардаг, хэн байхаас үл хамааран — оролцох ижил боломжтой байх ёстой. Тэгш оролцоо хүүхэд бүрт хязгааргүй боломжийг нээнэ.</p>
        </div>
      </section>

      {/* STRUCTURE */}
      <section className="container-x py-20 lg:py-28">
        <SectionHeading eyebrow="Бүтэц" title="Аймгаас сум хүртэл" intro="Аймгийн Хүүхдийн Зөвлөл болон дөрвөн сумын зөвлөл хамтран ажиллана." action={<ButtonLink href="/councils" variant="secondary" size="sm">Газрын зураг харах</ButtonLink>} />
        <div className="mt-12 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
          <div className="relative overflow-hidden rounded-[2rem] bg-blue-night p-8 text-white">
            <BrandArt name="grid-outline" className="absolute -right-24 -bottom-24 w-[36rem] max-w-none opacity-[0.1] invert" sizes="36rem" />
            <p className="relative eyebrow text-white/60">Аймгийн түвшин</p>
            <h3 className="relative mt-3 text-2xl font-semibold">{SITE.name}</h3>
            {aimag.length > 0 && (
              <dl className="relative mt-8 grid grid-cols-3 gap-3">
                {aimag.map((s) => {
                  const n = statNumber(s.value);
                  return (
                    <div key={s.label} className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                      <dt className="text-xs text-white/60">{s.label}</dt>
                      <dd className="mt-1 font-display text-2xl font-bold">{n ? nf.format(n) : s.value}</dd>
                    </div>
                  );
                })}
              </dl>
            )}
            {aimag[0]?.source && <p className="relative mt-4 text-xs text-white/50">Эх сурвалж: {aimag[0].source}</p>}
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {soums.map((s) => {
              const tone = toneFor(s.slug);
              return (
                <li key={s.id}>
                  <Link href={`/councils/${s.slug}`} className="group flex h-full items-center gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-ink-3">
                    <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl font-display text-xl font-bold text-white", tone.bg)}>{s.name.slice(0, 1)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-ink-3">Сумын түвшин</span>
                      <span className="block font-semibold leading-snug">{s.council_name}</span>
                    </span>
                    <ArrowRight className="size-5 text-ink-3 transition group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* PHOTOS */}
      <section className="bg-paper-2 py-20 lg:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Мөчүүд" title={<>Бид <span className="text-blue">хамтдаа</span></>} intro="Зөвлөлийн гишүүдийн оролцсон арга хэмжээ, цуглаанаас." />
          <div className="mt-12 columns-2 gap-4 md:columns-3 lg:columns-4 [&>figure]:mb-4">
            {GALLERY.map((p) => (
              <figure key={p.src} className="group relative break-inside-avoid overflow-hidden rounded-[1.25rem] bg-paper-3">
                <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(min-width:1024px) 22vw, (min-width:768px) 30vw, 48vw" className="h-auto w-full transition duration-700 group-hover:scale-105" />
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-xs text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">{p.alt}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-6 text-xs text-ink-3">Хүүхдийн зургийг зөвхөн асран хамгаалагчийн зөвшөөрөлтэйгөөр нийтэлдэг. Зурагтай холбоотой хүсэлт байвал <Link href="/contact" className="font-semibold text-blue underline">бидэнд мэдэгдээрэй</Link>.</p>
        </div>
      </section>

      {/* GET INVOLVED */}
      <section className="container-x py-20 lg:py-28">
        <SectionHeading eyebrow="Оролцох" title="Чи хэрхэн нэгдэх вэ?" />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INVOLVE.map((a, i) => (
            <Reveal key={a.href} delay={i * 0.06} className="h-full">
              <Link href={a.href} className="group flex h-full flex-col rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(11_45_107/0.45)]">
                <span className={cn("grid size-14 place-items-center rounded-2xl transition duration-300 group-hover:scale-110 group-hover:rotate-[-6deg]", a.tone)}><a.icon className="size-7" aria-hidden /></span>
                <h3 className="mt-6 text-xl font-semibold">{a.title}</h3>
                <p className="mt-2 text-ink-2">{a.body}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 font-semibold text-blue">Эхлэх <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-6 flex flex-col items-start gap-4 rounded-[var(--radius-card)] bg-gradient-to-br from-sky/15 via-white to-orange/10 p-7 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold">Зөвлөлийн талаар асуух зүйл байна уу?</h3>
            <p className="mt-1 text-ink-2">Бидэнтэй холбогдох эсвэл санал хүсэлтээ илгээгээрэй.</p>
          </div>
          <ButtonLink href="/contact" variant="primary">Холбоо барих <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        </div>
      </section>
    </>
  );
}

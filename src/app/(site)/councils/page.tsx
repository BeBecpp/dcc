import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Building2, Maximize2, MessagesSquare, Users } from "lucide-react";
import { asStats, getSoums } from "@/lib/data/public";
import { PageHero, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { BrandArt } from "@/components/brand/Pattern";
import { Reveal } from "@/components/home/Reveal";
import { DarkhanMap } from "@/components/map/DarkhanMap";
import { AREA_SOURCE, nf, statNumber, toMapSoum, toneFor } from "@/components/public/soum";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Сумын зөвлөлүүд",
  description: "Дархан-Уул аймгийн Дархан, Хонгор, Орхон, Шарын гол сумдын Хүүхдийн зөвлөлүүд.",
  alternates: { canonical: "/councils" },
};

export default async function CouncilsPage() {
  const soums = await getSoums();
  const sources = [...new Set(soums.map((s) => asStats(s.stats)[0]?.source).filter(Boolean))];

  return (
    <>
      <PageHero
        eyebrow="Дархан-Уул аймаг"
        title={<>Дөрвөн сум. <span className="text-orange-ink">Нэг зөвлөл.</span></>}
        intro="Сум бүрийн хүүхдүүд өөрийн сумын зөвлөлөөр дамжуулан санаагаа хуваалцаж, аймгийн Хүүхдийн Зөвлөлтэй хамтран ажиллана. Газрын зураг дээрээс сумаа сонгоорой."
      />

      <section className="container-x py-14 lg:py-20">
        <div className="rounded-[2rem] bg-white p-6 ring-1 ring-line sm:p-10">
          <DarkhanMap soums={soums.map(toMapSoum)} populationSource={sources.length ? `Хүн амын тоо: ${sources.join("; ")}` : undefined} />
        </div>
      </section>

      <section className="container-x pb-16 lg:pb-24">
        <SectionHeading eyebrow="Сумдын зөвлөлүүд" title="Сумаа сонгоод танилцаарай" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {soums.map((s, i) => {
            const tone = toneFor(s.slug);
            const pop = asStats(s.stats)[0];
            const popN = statNumber(pop?.value);
            return (
              <Reveal key={s.id} delay={i * 0.06} className="h-full">
                <Link href={`/councils/${s.slug}`} className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(11_45_107/0.45)]">
                  <div className={cn("relative h-28 overflow-hidden", tone.bg)}>
                    <BrandArt name="block-gradient-outline" className="absolute -right-10 -bottom-6 w-[26rem] max-w-none opacity-40 mix-blend-screen" sizes="26rem" />
                    <span className="absolute bottom-4 left-6 font-display text-3xl font-bold text-white drop-shadow-sm">{s.name}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-semibold leading-snug">{s.council_name}</h3>
                    <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-paper p-3">
                        <dt className="flex items-center gap-1 text-xs font-semibold text-ink-3"><Users className="size-3.5" aria-hidden />{pop?.label ?? "Хүн ам"}</dt>
                        <dd className="mt-1 font-display text-lg font-semibold">{popN ? nf.format(popN) : "—"}</dd>
                      </div>
                      <div className="rounded-xl bg-paper p-3">
                        <dt className="flex items-center gap-1 text-xs font-semibold text-ink-3"><Maximize2 className="size-3.5" aria-hidden />Талбай</dt>
                        <dd className="mt-1 font-display text-lg font-semibold">{s.area_km2 ? `${nf.format(Number(s.area_km2))} км²` : "—"}</dd>
                      </div>
                    </dl>
                    <span className={cn("mt-auto inline-flex items-center gap-1.5 pt-6 font-semibold", tone.text)}>
                      Зөвлөлийн хуудас <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-ink-3">{AREA_SOURCE}.</p>
      </section>

      <section className="relative overflow-hidden bg-blue-night py-16 text-white lg:py-24">
        <BrandArt name="grid-outline" className="absolute -top-40 -right-40 w-[56rem] max-w-none opacity-[0.08] invert" sizes="56rem" />
        <div className="container-x relative grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow text-white/70">Бүтэц</p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Сумаас аймаг хүртэл дуу хоолой хүрнэ</h2>
            <p className="mt-4 text-lg text-white/75">Хүүхдийн санал сумын түвшинд яригдаж, аймгийн зөвлөлөөр дамжин шийдвэр гаргагчдад хүрэх ёстой. Энэ сайт тэр замыг илүү ойр, ил тод болгоход туслана.</p>
          </div>
          <ol className="grid gap-3">
            {[
              { icon: MessagesSquare, title: "Сумын зөвлөл", body: "Тухайн сумын хүүхдүүд санаа, асуудлаа хэлэлцэж, арга хэмжээ зохион байгуулна." },
              { icon: Building2, title: "Аймгийн Хүүхдийн Зөвлөл", body: "Сумдын саналыг нэгтгэж, аймгийн хэмжээний санаачилга, хэлэлцүүлэг өрнүүлнэ." },
              { icon: Users, title: "Шийдвэр гаргагчид", body: "Хүүхдийн үзэл бодлыг холбогдох байгууллага, албан тушаалтнуудад хүргэнэ." },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-5 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/10"><step.icon className="size-6 text-orange" aria-hidden /></span>
                <div>
                  <p className="text-xs font-semibold text-white/50">0{i + 1}</p>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1 text-white/70">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-16 text-center lg:py-20">
        <h2 className="text-3xl font-semibold sm:text-4xl">Өөрийн сумын зөвлөлд нэгдэх үү?</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-ink-2">Өргөдөл гаргахдаа сумаа сонгоход л хангалттай.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/join" variant="accent" size="lg">Гишүүн болох</ButtonLink>
          <ButtonLink href="/about" variant="secondary" size="lg">Зөвлөлийн тухай</ButtonLink>
        </div>
      </section>
    </>
  );
}

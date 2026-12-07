import type { Metadata } from "next";
import Image from "next/image";
import { CalendarRange, Lightbulb, MapPin, Star } from "lucide-react";
import { getProjects, mediaUrl } from "@/lib/data/public";
import { PageHero, EmptyState, Badge } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { BrandPattern } from "@/components/brand/Pattern";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { RichText } from "@/components/public/RichText";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Төслүүд",
  description: "Хүүхдийн Зөвлөлийн гишүүдийн санаачилсан болон хэрэгжүүлсэн төсөл, санаачилгууд.",
  alternates: { canonical: "/projects" },
};

const TONES = ["bg-blue", "bg-green", "bg-orange", "bg-purple"];

export default async function ProjectsPage() {
  const projects = await getProjects({ limit: 60 });

  return (
    <>
      <PageHero
        eyebrow="Санаачилга"
        title={<>Хүүхдийн санаа, <span className="text-blue">бодит өөрчлөлт</span></>}
        intro="Зөвлөлийн гишүүдийн санаачилж, хамтран хэрэгжүүлсэн төслүүд."
      />

      <section className="container-x py-12 lg:py-16">
        {projects.length === 0 ? (
          <EmptyState
            title="Төслүүд удахгүй нийтлэгдэнэ"
            body="Зөвлөлийн хэрэгжүүлсэн төсөл, санаачилгууд энд танилцуулагдана. Чамд төслийн санаа байна уу?"
            mascot={<Dazukhan state="thinking" size={130} />}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink href="/feedback" size="sm" variant="accent"><Lightbulb className="size-4" aria-hidden />Санаагаа илгээх</ButtonLink>
                <ButtonLink href="/opportunities" size="sm" variant="secondary">Боломжууд</ButtonLink>
              </div>
            }
          />
        ) : (
          <div className="space-y-8">
            {projects.map((p, i) => {
              const cover = mediaUrl(p.cover?.path);
              const flip = i % 2 === 1;
              return (
                <article key={p.id} id={p.slug} className="scroll-mt-28 overflow-hidden rounded-[2rem] bg-white ring-1 ring-line transition target:ring-4 target:ring-orange/60 lg:grid lg:grid-cols-2">
                  <div className={cn("relative min-h-64 overflow-hidden", flip && "lg:order-2", !cover && TONES[i % TONES.length])}>
                    {cover ? (
                      <Image src={cover} alt={p.cover?.alt ?? ""} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
                    ) : (
                      <BrandPattern tone="dark" className="opacity-70" />
                    )}
                    {p.featured && <span className="absolute top-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink"><Star className="size-3.5 fill-orange text-orange" aria-hidden />Онцлох</span>}
                  </div>
                  <div className="p-7 sm:p-10">
                    <div className="flex flex-wrap gap-2">
                      {p.year && <Badge tone="blue"><CalendarRange className="size-3" aria-hidden />{p.year}</Badge>}
                      {p.soum && <Badge><MapPin className="size-3" aria-hidden />{p.soum.name}</Badge>}
                    </div>
                    <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl"><a href={`#${p.slug}`} className="hover:text-blue">{p.title}</a></h2>
                    {p.summary && <p className="mt-3 text-lg text-ink-2">{p.summary}</p>}
                    <RichText html={p.body_html} className="mt-5" />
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

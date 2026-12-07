import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Scale } from "lucide-react";
import { getResources } from "@/lib/data/public";
import { PageHero, EmptyState } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { ResourceList } from "@/components/public/ResourceList";

export const metadata: Metadata = {
  title: "Материал",
  description: "Хүүхдийн эрх, оролцоо, зөвлөлийн үйл ажиллагаатай холбоотой гарын авлага, баримт бичиг, хэрэгтэй холбоосууд.",
  alternates: { canonical: "/resources" },
};

export default async function ResourcesPage() {
  const resources = await getResources({ transparency: false });

  return (
    <>
      <PageHero
        eyebrow="Номын сан"
        title={<>Хэрэгтэй <span className="text-green-ink">материал</span></>}
        intro="Гарын авлага, танилцуулга, хэрэгтэй холбоосууд — татаж аваад ашиглаарай."
      />
      <section className="container-x py-12 lg:py-16">
        {resources.length ? (
          <ResourceList items={resources} />
        ) : (
          <EmptyState
            title="Материал удахгүй нэмэгдэнэ"
            body="Хүүхдийн эрх, оролцооны гарын авлага, зөвлөлийн баримт бичгүүд энд байршина."
            mascot={<Dazukhan state="thinking" size={120} />}
            action={<ButtonLink href="/help" size="sm" variant="secondary"><BookOpen className="size-4" aria-hidden />Тусламж, дэмжлэг</ButtonLink>}
          />
        )}
        <Link href="/transparency" className="group mt-12 flex items-center justify-between gap-6 rounded-[var(--radius-card)] bg-blue-night p-7 text-white transition hover:-translate-y-0.5">
          <span className="flex items-center gap-4">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/10"><Scale className="size-6 text-orange" aria-hidden /></span>
            <span><span className="block text-lg font-semibold">Ил тод байдал</span><span className="text-white/70">Тайлан, шийдвэр, санхүүгийн мэдээлэл</span></span>
          </span>
          <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
        </Link>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { ClipboardList, Eye, FileCheck2, MessageSquareReply, Scale } from "lucide-react";
import { getResources } from "@/lib/data/public";
import { PageHero, EmptyState, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { ResourceList } from "@/components/public/ResourceList";

export const metadata: Metadata = {
  title: "Ил тод байдал",
  description: "Хүүхдийн Зөвлөлийн тайлан, шийдвэр, хурлын тэмдэглэл болон санал хүсэлтийн хариу.",
  alternates: { canonical: "/transparency" },
};

const HOW = [
  { icon: ClipboardList, title: "Тайлан нийтлэх", body: "Зөвлөлийн үйл ажиллагааны тайлан, хурлын шийдвэрийг энэ хуудсанд байршуулна." },
  { icon: MessageSquareReply, title: "Санал бүрт хариу", body: "Санал хүсэлт илгээхэд мөрдөх код өгөгдөнө. Түүгээр хариу, явцаа шалгана." },
  { icon: FileCheck2, title: "Хариуцлагатай удирдлага", body: "Админ хэсэгт хийсэн өөрчлөлтүүд аудитын бүртгэлд хадгалагдана." },
  { icon: Eye, title: "Хувийн нууцыг хамгаалах", body: "Ил тод байдал нь хүүхдийн хувийн мэдээллийг задруулах гэсэн үг биш. Гишүүдийн жагсаалтыг нийтэлдэггүй." },
];

export default async function TransparencyPage() {
  const docs = await getResources({ transparency: true });

  return (
    <>
      <PageHero
        tone="blue"
        eyebrow="Хариуцлага"
        title="Ил тод байдал"
        intro="Хүүхдүүд өөрсдийн зөвлөл юу хийж, ямар шийдвэр гаргаж байгааг мэдэх эрхтэй. Бид тайлангаа нээлттэй байлгана."
      />

      <section className="container-x py-14 lg:py-20">
        <SectionHeading eyebrow="Хэрхэн тайлагнадаг вэ" title="Нээлттэй байх дөрвөн амлалт" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW.map((h) => (
            <div key={h.title} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
              <h.icon className="size-8 text-blue" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold">{h.title}</h3>
              <p className="mt-2 text-ink-2">{h.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pb-10">
        <SectionHeading eyebrow="Баримт бичиг" title="Тайлан ба шийдвэрүүд" />
        <div className="mt-10">
          {docs.length ? (
            <ResourceList items={docs} groupLabel="Төрөл" />
          ) : (
            <EmptyState
              title="Нийтлэгдсэн тайлан одоогоор алга"
              body="Зөвлөлийн анхны тайлан, шийдвэрүүд батлагдмагц энд нийтлэгдэнэ. Асуух зүйл байвал санал хүсэлтээр илгээгээрэй."
              mascot={<Dazukhan state="resting" size={120} />}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <ButtonLink href="/feedback" size="sm" variant="primary"><Scale className="size-4" aria-hidden />Асуулт илгээх</ButtonLink>
                  <ButtonLink href="/resources" size="sm" variant="secondary">Бусад материал</ButtonLink>
                </div>
              }
            />
          )}
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Ear, GraduationCap, HeartHandshake, Home, Lock, MessageCircleHeart, School, ShieldOff, Users } from "lucide-react";
import { EMERGENCY } from "@/lib/site";
import { PageHero, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { EmergencyCallCards } from "@/components/public/EmergencyCallCards";

export const metadata: Metadata = {
  title: "Тусламж, дэмжлэг",
  description: "Аюулд орсон эсвэл ярих хүн хэрэгтэй үед: 108 — Хүүхдийн тусламжийн утас, 102 — Цагдаа. Итгэдэг насанд хүрэгчдэд хандах зөвлөмж.",
  alternates: { canonical: "/help" },
};

const ME_STEPS = [
  { title: "Аюулгүй газар оч", body: "Боломжтой бол чамайг гомдоож буй хүнээс холдож, олон хүнтэй, гэрэлтэй газар оч." },
  { title: "Залга", body: `Яг одоо аюултай бол ${EMERGENCY.police.number}. Ярих, зөвлөгөө авах хэрэгтэй бол ${EMERGENCY.child.number} — 24 цаг, үнэ төлбөргүй.` },
  { title: "Итгэдэг хүндээ хэл", body: "Эцэг эх, багш, сургуулийн нийгмийн ажилтан эсвэл итгэдэг өөр насанд хүрсэн хүнд юу болсныг хэл." },
];

const FRIEND_STEPS = [
  { icon: Ear, title: "Сонс", body: "Найзыгаа тайвнаар сонс. Буруутгах, шүүмжлэх хэрэггүй." },
  { icon: HeartHandshake, title: "Итгэ", body: "«Чамд итгэж байна. Чи ганцаараа биш» гэж хэл." },
  { icon: Users, title: "Насанд хүрэгчид хэл", body: "Нууц хадгалахыг хүссэн ч аюул байвал итгэдэг насанд хүрсэн хүнд заавал хэл." },
  { icon: AlertTriangle, title: "Өөрөө бүү эрсдэл хий", body: "Аюултай нөхцөлд өөрөө орж оролцохгүй, 102 эсвэл 108 руу залга." },
];

const ADULTS = [
  { icon: Home, title: "Эцэг эх, асран хамгаалагч", body: "Гэр бүлийн итгэдэг гишүүн чамд хамгийн түрүүнд тусалж чадна." },
  { icon: GraduationCap, title: "Анги удирдсан багш", body: "Багш чинь сургууль дээрх асуудлыг шийдвэрлэхэд тусална." },
  { icon: School, title: "Сургуулийн нийгмийн ажилтан", body: "Хүүхдийн хамгааллын асуудлаар зөвлөгөө өгч, холбогдох газарт хандахад тусална." },
  { icon: Users, title: "Итгэдэг өөр насанд хүрэгч", body: "Хамаатан, дасгалжуулагч, эмч гэх мэт чамд итгэл төрүүлдэг хүн." },
];

export default function HelpPage() {
  return (
    <>
      <PageHero
        tone="blue"
        eyebrow="Тусламж, дэмжлэг"
        title={<>Чи <span className="text-orange">ганцаараа биш.</span></>}
        intro="Хэрэв чи эсвэл өөр хүүхэд аюулд орсон, айж байгаа, эсвэл ярих хүн хэрэгтэй бол доорх дугаар руу залгаарай."
      />

      <section className="container-x -mt-2 py-12 lg:py-16">
        <EmergencyCallCards />
        <div role="note" className="mt-6 flex gap-4 rounded-[var(--radius-card)] border border-red/30 bg-red/5 p-5 sm:p-6">
          <ShieldOff className="size-6 shrink-0 text-red-ink" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Энэ вэбсайт яаралтай тусламжийн үйлчилгээ биш.</p>
            <p className="mt-1 text-ink-2">Сайтаар илгээсэн мессеж, санал хүсэлтийг шууд уншиж хариулах боломжгүй. Яаралтай үед заавал утсаар залгаарай.</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-3">
          108 — Хүүхдийн тусламжийн утас. Дэлгэрэнгүй: <a href="https://108.mn" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue underline">108.mn</a>
        </p>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <SectionHeading eyebrow="Чи өөрөө аюулд байвал" title="Гурван алхам" />
            <ol className="mt-8 space-y-4">
              {ME_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-5 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-orange font-display text-xl font-bold text-ink">{i + 1}</span>
                  <div><h3 className="text-lg font-semibold">{s.title}</h3><p className="mt-1 text-ink-2">{s.body}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative flex flex-col justify-end overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky/20 via-white to-green/10 p-8 ring-1 ring-line sm:p-10">
            <Dazukhan state="helping" size={170} className="mb-6 self-center" />
            <h3 className="text-2xl font-semibold">Энэ чиний буруу биш</h3>
            <p className="mt-3 text-ink-2">Хэн нэгэн чамайг гомдоож, айлгаж, дарамталж байгаа бол энэ нь чиний буруу биш. Тусламж хүсэх нь зоригтой алхам.</p>
          </div>
        </div>
      </section>

      <section className="bg-paper-2 py-16 lg:py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Найз чинь аюулд байвал" title="Найздаа хэрхэн туслах вэ?" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FRIEND_STEPS.map((s) => (
              <div key={s.title} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
                <s.icon className="size-8 text-green-ink" aria-hidden />
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 lg:py-20">
        <SectionHeading eyebrow="Итгэдэг насанд хүрэгч" title="Хэнд хандаж болох вэ?" intro="Ярихад хэцүү байж болно. Гэхдээ итгэдэг насанд хүрсэн хүнд хэлэх нь тусламж авах хамгийн хурдан арга." />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADULTS.map((a) => (
            <div key={a.title} className="flex flex-col rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
              <span className="grid size-12 place-items-center rounded-2xl bg-blue/10 text-blue"><a.icon className="size-6" aria-hidden /></span>
              <h3 className="mt-4 text-lg font-semibold">{a.title}</h3>
              <p className="mt-2 text-ink-2">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pb-8">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-white p-8 ring-1 ring-line">
            <Lock className="size-8 text-purple" aria-hidden />
            <h2 className="mt-4 text-2xl font-semibold">Онлайн мэдээлэх суваг одоогоор нээгдээгүй</h2>
            <p className="mt-3 text-ink-2">Хүүхэд хамгааллын асуудлыг сайтаар дамжуулан мэдээлэх хаалттай суваг насанд хүрэгчдийн хамгааллын баг бүрэн бэлэн болсны дараа нээгдэнэ. Тэр хүртэл 108 эсвэл 102 руу залгаарай.</p>
          </div>
          <div className="flex flex-col rounded-[2rem] bg-blue-deep p-8 text-white">
            <MessageCircleHeart className="size-8 text-orange" aria-hidden />
            <h2 className="mt-4 text-2xl font-semibold">Яаралтай биш санал, асуулт уу?</h2>
            <p className="mt-3 text-white/80">Зөвлөлд санаа, санал, гомдлоо нэрээ нууцлан илгээж болно. Хувийн мэдээллээ бүү бичээрэй.</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <ButtonLink href="/feedback" variant="light">Санал хүсэлт илгээх <ArrowRight className="size-4" aria-hidden /></ButtonLink>
              <Link href="/privacy" className="inline-flex h-11 items-center px-2 font-semibold text-white/85 underline-offset-4 hover:underline">Нууцлалын бодлого</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircleHeart, Phone, Search, ShieldAlert } from "lucide-react";
import { getSettings, getSoums } from "@/lib/data/public";
import { EMERGENCY } from "@/lib/site";
import { PageHero, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { toneFor } from "@/components/public/soum";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Холбоо барих",
  description: "Дархан-Уул аймгийн Хүүхдийн Зөвлөлтэй холбогдох арга зам.",
  alternates: { canonical: "/contact" },
};

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const https = (v: string | null) => (v && /^https:\/\//.test(v) ? v : null);

function FacebookIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={cn("fill-[#1877f2]", className)} aria-hidden><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.02 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.09 24 12.07Z" /></svg>;
}

export default async function ContactPage() {
  const [settings, soums] = await Promise.all([getSettings(), getSoums()]);
  const email = str(settings["org.contact_email"]);
  const phone = str(settings["org.contact_phone"]);
  const facebook = https(str(settings["org.facebook_url"]));
  const address = str(settings["org.address"]);
  const hasOrg = Boolean(email || phone || facebook || address);
  const soumContacts = soums.filter((s) => s.public_email || s.public_phone || https(s.facebook_url));

  const channels = [
    email && { icon: Mail, label: "И-мэйл", value: email, href: `mailto:${email}` },
    phone && { icon: Phone, label: "Утас", value: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
    facebook && { icon: FacebookIcon, label: "Facebook", value: "Facebook хуудас", href: facebook, external: true },
    address && { icon: MapPin, label: "Хаяг", value: address },
  ].filter(Boolean) as { icon: (p: { className?: string }) => ReactNode; label: string; value: string; href?: string; external?: boolean }[];

  return (
    <>
      <PageHero eyebrow="Холбоо барих" title={<>Бидэнтэй <span className="text-blue">холбогдоорой</span></>} intro="Асуулт, санал, хамтын ажиллагааны хүсэлт байвал доорх сувгаар хандаарай." />

      <section className="container-x py-12 lg:py-16">
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          {hasOrg ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {channels.map((c) => {
                const inner = (
                  <>
                    <span className="grid size-12 place-items-center rounded-2xl bg-blue/10 text-blue"><c.icon className="size-6" /></span>
                    <span className="mt-5 block text-sm text-ink-3">{c.label}</span>
                    <span className="mt-1 block text-lg font-semibold break-words">{c.value}</span>
                  </>
                );
                return (
                  <li key={c.label}>
                    {c.href ? (
                      <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="block h-full rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-ink-3">{inner}</a>
                    ) : (
                      <div className="h-full rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky/15 via-white to-orange/10 p-8 ring-1 ring-line sm:flex-row sm:items-end sm:gap-8 sm:p-10">
              <div className="flex-1">
                <h2 className="text-2xl font-semibold sm:text-3xl">Албан ёсны холбоо барих мэдээлэл удахгүй нэмэгдэнэ</h2>
                <p className="mt-3 text-ink-2">Зөвлөлийн и-мэйл, утас, хаягийг баталгаажуулсны дараа энд нийтэлнэ. Тэр хүртэл санал хүсэлтийн маягтаар бидэнд бичээрэй — мөрдөх кодоор хариугаа шалгах боломжтой.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href="/feedback" variant="primary"><MessageCircleHeart className="size-4" aria-hidden />Санал хүсэлт илгээх</ButtonLink>
                  <ButtonLink href="/search" variant="secondary"><Search className="size-4" aria-hidden />Сайтаас хайх</ButtonLink>
                </div>
              </div>
              <Dazukhan state="greeting" size={160} className="mt-8 self-center sm:mt-0" />
            </div>
          )}

          <div className="flex flex-col gap-5">
            <Link href="/feedback" className="group rounded-[2rem] bg-blue-deep p-7 text-white transition hover:-translate-y-0.5">
              <MessageCircleHeart className="size-8 text-orange" aria-hidden />
              <h2 className="mt-4 text-xl font-semibold">Санал хүсэлтийн маягт</h2>
              <p className="mt-2 text-white/80">Нэрээ нууцлан бичиж болно. Илгээсний дараа мөрдөх код авна.</p>
              <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-orange">Бичих <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </Link>
            <div className="rounded-[2rem] border border-red/30 bg-red/5 p-7">
              <ShieldAlert className="size-8 text-red-ink" aria-hidden />
              <h2 className="mt-4 text-xl font-semibold">Яаралтай тохиолдолд</h2>
              <p className="mt-2 text-ink-2">Энэ сайт яаралтай тусламжийн үйлчилгээ биш. Шууд залгаарай:</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[EMERGENCY.child, EMERGENCY.police].map((e) => (
                  <a key={e.number} href={`tel:${e.number}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 font-semibold ring-1 ring-line hover:ring-ink-3">
                    <Phone className="size-4 text-red-ink" aria-hidden /><span className="font-display">{e.number}</span><span className="text-sm text-ink-3">{e.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {soumContacts.length > 0 && (
        <section className="container-x py-12">
          <SectionHeading eyebrow="Сумдын зөвлөлүүд" title="Сумын зөвлөлтэй холбогдох" />
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {soumContacts.map((s) => {
              const fb = https(s.facebook_url);
              return (
                <div key={s.id} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
                  <div className="flex items-center gap-2"><span className={cn("size-3 rounded-full", toneFor(s.slug).bg)} /><Link href={`/councils/${s.slug}`} className="font-semibold hover:text-blue">{s.council_name}</Link></div>
                  <ul className="mt-4 space-y-2 text-sm">
                    {s.public_email && <li><a href={`mailto:${s.public_email}`} className="inline-flex items-center gap-2 text-ink-2 hover:text-ink"><Mail className="size-4" aria-hidden />{s.public_email}</a></li>}
                    {s.public_phone && <li><a href={`tel:${s.public_phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 text-ink-2 hover:text-ink"><Phone className="size-4" aria-hidden />{s.public_phone}</a></li>}
                    {fb && <li><a href={fb} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-ink-2 hover:text-ink"><FacebookIcon className="size-4" />Facebook</a></li>}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="container-x py-12">
        <div className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] bg-paper-2 p-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink-2">Зөвлөлийн зорилго, бүтэц, хэрхэн нэгдэх тухай «Бидний тухай» хуудаснаас уншаарай.</p>
          <ButtonLink href="/about" variant="secondary" size="sm">Зөвлөлийн тухай</ButtonLink>
        </div>
      </section>
    </>
  );
}

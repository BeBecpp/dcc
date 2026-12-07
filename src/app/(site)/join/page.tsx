import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CalendarHeart, Lightbulb, Megaphone, Users } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getFlags } from "@/lib/data/public";
import { PageHero } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { JoinForm } from "@/components/member/JoinForm";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { APPLICATION_STATUS_LABELS } from "@/lib/format";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = { title: "Гишүүн болох", description: "Дархан-Уул аймгийн Хүүхдийн Зөвлөлийн гишүүнчлэлийн өргөдөл." };

const PERKS = [
  { icon: Megaphone, title: "Дуу хоолойгоо хүргэ", body: "Хүүхдэд хамаатай шийдвэрт санал бодлоо илэрхийлнэ." },
  { icon: Lightbulb, title: "Төсөл санаачил", body: "Сургууль, сумандаа өөрчлөлт авчрах санаагаа хэрэгжүүлнэ." },
  { icon: CalendarHeart, title: "Арга хэмжээнд оролц", body: "Сургалт, цуглаан, хэлэлцүүлэгт оролцоно." },
  { icon: Users, title: "Найз нөхөдтэй бол", body: "Аймгийн өнцөг булан бүрийн үе тэнгийнхэнтэйгээ танилцана." },
];

export default async function JoinPage() {
  const [user, flags] = await Promise.all([getSessionUser(), getFlags()]);
  let body: React.ReactNode;

  if (!flags.membership_applications) {
    body = <Notice title="Өргөдөл хүлээн авах түр хаалттай" text="Элсэлт нээгдэхэд энд зарлагдана." />;
  } else if (!user) {
    body = (
      <div className="rounded-[var(--radius-card)] bg-white p-8 ring-1 ring-line">
        <h2 className="text-2xl font-semibold">Эхлээд бүртгэлээ үүсгээрэй</h2>
        <p className="mt-2 text-ink-2">Өргөдлийн төлөв, мэдэгдлийг өөрийн хуудаснаас хардаг тул бүртгэлтэй байх шаардлагатай. 1 минут ч болохгүй.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/register" variant="accent" size="lg">Бүртгүүлэх</ButtonLink>
          <ButtonLink href="/login?next=/join" variant="secondary" size="lg">Нэвтрэх</ButtonLink>
        </div>
      </div>
    );
  } else {
    const supabase = await createClient();
    const [{ data: membership }, { data: open }, { data: profile }] = await Promise.all([
      supabase.from("memberships").select("id, active").eq("user_id", user.id).eq("active", true).maybeSingle(),
      supabase.from("membership_applications").select("status, created_at").eq("user_id", user.id).in("status", ["submitted", "under_review", "info_requested"]).maybeSingle(),
      supabase.from("profiles").select("display_name, age_band, soum:soums(slug)").eq("id", user.id).maybeSingle(),
    ]);
    if (membership) {
      body = <Notice ok title="Та аль хэдийн гишүүн байна 🎉" text="Гишүүний картаа болон арга хэмжээнүүдээ өөрийн хуудаснаас хараарай." href="/account" cta="Миний хуудас" />;
    } else if (open) {
      body = <Notice title={`Таны өргөдөл: ${APPLICATION_STATUS_LABELS[open.status]}`} text="Шийдвэр гармагц таны хуудсанд мэдэгдэл ирнэ." href="/account" cta="Төлөв харах" />;
    } else {
      const soum = (profile?.soum as { slug: string } | null)?.slug ?? "";
      body = <JoinForm defaults={{ display_name: profile?.display_name ?? "", age_band: profile?.age_band ?? "", soum }} />;
    }
  }

  return (
    <>
      <PageHero eyebrow="Гишүүнчлэл" title={<>Хүүхдийн зөвлөлд <span className="text-orange-ink">нэгдээрэй</span></>} intro="Дархан-Уул аймгийн хүүхэд бүр зөвлөлд нэгдэх өргөдөл өгч болно. Өргөдлийг зөвлөлийн зохицуулагч хянан шийдвэрлэнэ." />
      <section className="container-x grid gap-10 py-14 lg:grid-cols-[1.5fr_1fr]">
        <div>{body}</div>
        <aside className="space-y-5">
          <div className="overflow-hidden rounded-[var(--radius-card)]">
            <Image src={PHOTOS.peer.src} alt={PHOTOS.peer.alt} width={PHOTOS.peer.w} height={PHOTOS.peer.h} sizes="(min-width:1024px) 30vw, 100vw" className="aspect-[4/3] h-auto w-full object-cover" />
          </div>
          <ul className="grid gap-3">
            {PERKS.map((p) => (
              <li key={p.title} className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue/10 text-blue"><p.icon className="size-5" aria-hidden /></span>
                <div><p className="font-semibold">{p.title}</p><p className="text-sm text-ink-2">{p.body}</p></div>
              </li>
            ))}
          </ul>
          <p className="rounded-2xl bg-paper-2 p-4 text-sm text-ink-2">Бид регистрийн дугаар, гэрийн хаяг, бичиг баримт асуухгүй. <Link href="/privacy" className="font-semibold text-blue underline">Нууцлалын бодлого</Link></p>
        </aside>
      </section>
    </>
  );
}

function Notice({ title, text, href, cta, ok }: { title: string; text: string; href?: string; cta?: string; ok?: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-card)] bg-white p-10 text-center ring-1 ring-line">
      <Dazukhan state={ok ? "celebrating" : "helping"} size={150} />
      {ok && <BadgeCheck className="mt-3 size-8 text-green" aria-hidden />}
      <h2 className="mt-3 text-2xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-ink-2">{text}</p>
      {href && cta && <ButtonLink href={href} className="mt-6">{cta}</ButtonLink>}
    </div>
  );
}

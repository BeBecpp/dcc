import type { Metadata } from "next";
import { connection } from "next/server";
import { EyeOff, Lock, MessageCircleHeart } from "lucide-react";
import { PageHero } from "@/components/ui/Section";
import { FeedbackForm, StatusForm } from "@/components/member/FeedbackForms";
import { getFlags } from "@/lib/data/public";
import { EMERGENCY } from "@/lib/site";

export const metadata: Metadata = { title: "Санал хүсэлт", description: "Хүүхдийн зөвлөлд санаа, санал, хүсэлтээ нэрээ нууцлан илгээх." };

export default async function FeedbackPage() {
  await connection();
  const flags = await getFlags();
  // eslint-disable-next-line react-hooks/purity
  const startedAt = Date.now();
  return (
    <>
      <PageHero eyebrow="Чиний дуу хоолой" title="Санал хүсэлт" intro="Сургууль, сум, аймагт юуг өөрчлөхийг хүсэж байна вэ? Санаа, санал, гомдлоо зөвлөлд илгээгээрэй. Нэрээ бичих шаардлагагүй." />
      <section className="container-x grid gap-8 py-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {flags.feedback_form ? <FeedbackForm startedAt={startedAt} /> : (
            <div className="rounded-[var(--radius-card)] bg-white p-8 ring-1 ring-line"><h2 className="text-xl font-semibold">Түр хаалттай</h2><p className="mt-2 text-ink-2">Санал хүсэлт хүлээн авах түр хаалттай байна. Удахгүй дахин нээгдэнэ.</p></div>
          )}
        </div>
        <aside className="space-y-5">
          <StatusForm />
          <ul className="space-y-3 rounded-[var(--radius-card)] bg-paper-2 p-6 text-sm text-ink-2">
            <li className="flex gap-3"><EyeOff className="size-5 shrink-0 text-blue" aria-hidden />Нэргүйгээр илгээж болно. Таны IP хаягийг хадгалахгүй.</li>
            <li className="flex gap-3"><Lock className="size-5 shrink-0 text-blue" aria-hidden />Зөвхөн эрх бүхий зохицуулагч уншина. Мөрдөх кодыг хэшлэж хадгална.</li>
            <li className="flex gap-3"><MessageCircleHeart className="size-5 shrink-0 text-blue" aria-hidden />Санал бүрийг хянаж, боломжтой бол хариу өгнө.</li>
          </ul>
          <div className="rounded-[var(--radius-card)] bg-red/10 p-6 text-sm text-ink">
            <p className="font-semibold text-red-ink">Энэ маягт яаралтай тусламжийн суваг биш.</p>
            <p className="mt-1">Аюулд байгаа бол <a href={`tel:${EMERGENCY.police.number}`} className="font-bold underline">{EMERGENCY.police.number}</a>, хүүхдийн тусламжийн утас <a href={`tel:${EMERGENCY.child.number}`} className="font-bold underline">{EMERGENCY.child.number}</a>.</p>
          </div>
        </aside>
      </section>
    </>
  );
}

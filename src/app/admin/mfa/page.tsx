import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/roles";
import { safeNext } from "@/lib/safe-redirect";
import { signOut } from "@/app/(auth)/actions";
import { MfaClient } from "./MfaClient";

export const metadata: Metadata = { title: "Хоёр шатлалт баталгаажуулалт" };

/** Works for aal1 staff on purpose: it is outside the (os) group that requires aal2. */
export default async function MfaPage(props: PageProps<"/admin/mfa">) {
  const sp = await props.searchParams;
  const raw = safeNext(typeof sp.next === "string" ? sp.next : "", "/admin");
  const next = raw.startsWith("/admin") && !raw.startsWith("/admin/mfa") ? raw : "/admin";

  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/admin/mfa?next=${next}`)}`);
  if (user.mustChangePassword) redirect(`/account/password?required=1&next=${encodeURIComponent(next)}`);
  if (!isStaff(user.roles)) redirect("/account?denied=1");
  if (user.aal === "aal2") redirect(next);

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="bg-blue-night px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Image src="/brand/mhz-logo-full-light.png" alt="Дархан-Уул аймгийн Хүүхдийн Зөвлөл" width={1200} height={287} priority className="h-9 w-auto" />
          <Link href="/" className="text-sm font-semibold text-white/80 hover:text-white">Сайт руу</Link>
        </div>
      </header>
      <main id="main" className="mx-auto grid w-full max-w-5xl flex-1 gap-10 px-5 py-10 sm:px-10 lg:grid-cols-[1fr_1.1fr] lg:py-16">
        <section>
          <span className="grid size-14 place-items-center rounded-2xl bg-blue/10 text-blue"><ShieldCheck className="size-7" aria-hidden /></span>
          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">Хоёр шатлалт баталгаажуулалт</h1>
          <p className="mt-4 text-ink-2">
            Council OS-д хүүхдийн гишүүнчлэлийн өргөдөл, асран хамгаалагчийн зөвшөөрөл, санал хүсэлт зэрэг эмзэг мэдээлэл хадгалагддаг.
            Тиймээс нууц үгээс гадна утсан дээрх баталгаажуулах апп-ын 6 оронтой кодыг шаарддаг.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-ink-2">
            <li className="rounded-2xl bg-white p-4 ring-1 ring-line"><strong className="text-ink">Яагаад?</strong> Нууц үг алдагдсан ч таны утасгүйгээр хэн ч удирдлагын хэсэгт нэвтэрч чадахгүй.</li>
            <li className="rounded-2xl bg-white p-4 ring-1 ring-line"><strong className="text-ink">Ямар апп?</strong> Google Authenticator, Microsoft Authenticator, 2FAS, Authy зэрэг TOTP дэмждэг аль ч апп болно.</li>
            <li className="rounded-2xl bg-white p-4 ring-1 ring-line"><strong className="text-ink">Утсаа солих эсвэл алдвал?</strong> Супер админд хандаж нууц үгээ сэргээлгэн, баталгаажуулалтаа дахин тохируулна.</li>
          </ul>
        </section>
        <section className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line sm:p-8">
          <MfaClient next={next} />
          <form action={signOut} className="mt-8 border-t border-line pt-5 text-center">
            <button type="submit" className="text-sm font-semibold text-ink-3 hover:text-ink">Өөр бүртгэлээр нэвтрэх (гарах)</button>
          </form>
        </section>
      </main>
    </div>
  );
}

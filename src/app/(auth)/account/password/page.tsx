import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KeyRound } from "lucide-react";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { getSessionUser } from "@/lib/auth/session";
import { safeNext } from "@/lib/safe-redirect";
import { signOut } from "../../actions";

export const metadata: Metadata = { title: "Нууц үг солих", robots: { index: false } };

export default async function PasswordPage(props: PageProps<"/account/password">) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account/password");
  const sp = await props.searchParams;
  const required = user.mustChangePassword;
  return (
    <div>
      <span className="grid size-14 place-items-center rounded-2xl bg-orange/15 text-orange-ink"><KeyRound className="size-7" aria-hidden /></span>
      <h1 className="mt-5 text-4xl font-bold">{required ? "Нууц үгээ солино уу" : "Нууц үг солих"}</h1>
      <p className="mt-3 text-ink-2">
        {required
          ? "Таны одоогийн нууц үг түр зуурынх (утасны дугаар эсвэл зохицуулагчийн өгсөн). Аюулгүй байдлын үүднээс үргэлжлүүлэхийн өмнө шинэ нууц үг тохируулна уу."
          : "Шинэ нууц үгээ оруулна уу."}
      </p>
      <div className="mt-8"><ChangePasswordForm next={safeNext(sp.next, "")} /></div>
      <form action={signOut} className="mt-6 text-center">
        <button className="text-sm font-semibold text-ink-3 hover:text-ink">Гарах</button>
      </form>
    </div>
  );
}

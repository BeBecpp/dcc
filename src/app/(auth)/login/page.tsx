import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionUser } from "@/lib/auth/session";
import { safeNext } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Нэвтрэх", robots: { index: false } };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = safeNext(sp.next, "");
  const user = await getSessionUser();
  if (user) redirect(user.mustChangePassword ? "/account/password?required=1" : next || "/account");
  return (
    <div>
      <p className="eyebrow">Тавтай морил</p>
      <h1 className="mt-3 text-4xl font-bold">Нэвтрэх</h1>
      <p className="mt-3 text-ink-2">Гишүүд утасны дугаараараа нэвтэрнэ. Анх удаа нэвтэрч байгаа бол нууц үг нь таны утасны дугаар бөгөөд дараа нь заавал солино.</p>
      <div className="mt-8"><LoginForm next={next} /></div>
    </div>
  );
}

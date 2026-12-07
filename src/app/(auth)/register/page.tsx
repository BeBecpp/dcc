import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Бүртгүүлэх", robots: { index: false } };

export default async function RegisterPage() {
  await connection();
  if (await getSessionUser()) redirect("/account");
  // eslint-disable-next-line react-hooks/purity
  const startedAt = Date.now();
  return (
    <div>
      <p className="eyebrow">Шинэ бүртгэл</p>
      <h1 className="mt-3 text-4xl font-bold">Бүртгүүлэх</h1>
      <p className="mt-3 text-ink-2">Бүртгэл үүсгээд гишүүнчлэлийн өргөдөл өгөх, арга хэмжээнд бүртгүүлэх боломжтой. Регистрийн дугаар, гэрийн хаяг асуухгүй.</p>
      <div className="mt-8"><RegisterForm startedAt={startedAt} /></div>
    </div>
  );
}

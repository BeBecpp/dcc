"use client";
import Link from "next/link";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-lg py-20 text-center">
      <h1 className="text-2xl font-semibold">Алдаа гарлаа</h1>
      <p className="mt-2 text-ink-2">Хуудсыг ачаалах үед алдаа гарлаа. Дахин оролдох эсвэл хянах самбар руу буцна уу. Асуудал давтагдвал техникийн хариуцагчид мэдэгдээрэй.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button type="button" onClick={reset} className="rounded-full bg-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-deep">Дахин оролдох</button>
        <Link href="/admin" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold ring-1 ring-line hover:ring-ink-3">Хянах самбар</Link>
      </div>
    </div>
  );
}

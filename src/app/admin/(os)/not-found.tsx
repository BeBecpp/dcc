import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <p className="font-display text-5xl font-bold text-blue">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Бичлэг олдсонгүй</h1>
      <p className="mt-2 text-ink-2">Устгагдсан, эсвэл таны эрхээр харах боломжгүй бичлэг байж магадгүй.</p>
      <Link href="/admin" className="mt-6 inline-block rounded-full bg-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-deep">Хянах самбар руу</Link>
    </div>
  );
}

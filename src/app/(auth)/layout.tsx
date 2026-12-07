import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { BrandArt } from "@/components/brand/Pattern";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { PHOTOS } from "@/lib/photos";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-ink"><ArrowLeft className="size-4" aria-hidden />Нүүр</Link>
        </div>
        <main id="main" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</main>
        <p className="text-center text-xs text-ink-3">Яаралтай тусламж: <a href="tel:108" className="font-bold text-red-ink">108</a> · <a href="tel:102" className="font-bold text-red-ink">102</a></p>
      </div>
      <aside aria-hidden className="relative hidden overflow-hidden bg-blue-night lg:block">
        <Image src={PHOTOS.team.src} alt="" fill priority sizes="50vw" className="object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-night via-blue-night/50 to-blue-night/10" />
        <BrandArt name="long-gradient" className="absolute top-10 left-10 h-10 w-auto opacity-90" sizes="600px" />
        <div className="absolute inset-x-12 bottom-12 flex items-end justify-between gap-6 text-white">
          <div className="max-w-sm">
            <p className="font-display text-4xl leading-tight font-bold">Чиний дуу хоолой чухал.</p>
            <p className="mt-3 text-white/75">Тэгш оролцоо — Хязгааргүй боломж</p>
          </div>
          <Dazukhan state="greeting" size={220} />
        </div>
      </aside>
    </div>
  );
}

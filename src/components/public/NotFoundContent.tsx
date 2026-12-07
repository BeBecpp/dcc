import Link from "next/link";
import { CalendarHeart, HandHeart, Home, Newspaper } from "lucide-react";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { BrandArt } from "@/components/brand/Pattern";
import { ButtonLink } from "@/components/ui/Button";
import { SearchBox } from "./SearchBox";

const LINKS = [
  { href: "/news", label: "Мэдээ", icon: Newspaper },
  { href: "/events", label: "Арга хэмжээ", icon: CalendarHeart },
  { href: "/help", label: "Тусламж", icon: HandHeart },
];

export function NotFoundContent() {
  return (
    <section className="relative overflow-hidden">
      <BrandArt name="grid-gradient-outline" className="absolute -top-32 -right-48 w-[60rem] max-w-none opacity-[0.16]" sizes="60rem" />
      <div className="container-x relative grid items-center gap-10 py-16 lg:grid-cols-[1fr_auto] lg:py-24">
        <div className="max-w-2xl">
          <p className="font-display text-7xl font-bold tracking-tight text-blue sm:text-8xl">404</p>
          <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">Энэ хуудас олдсонгүй</h1>
          <p className="mt-5 text-lg text-ink-2">Холбоос буруу, эсвэл хуудас шилжсэн байж магадгүй. Санаа зоволтгүй — хамтдаа зөв замаа олъё.</p>
          <SearchBox action="/search" placeholder="Мэдээ, арга хэмжээ, материал хайх…" className="mt-8 max-w-xl" />
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/" variant="primary"><Home className="size-4" aria-hidden /> Нүүр хуудас</ButtonLink>
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="group inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 font-semibold text-ink ring-1 ring-line transition hover:ring-ink-3">
                <l.icon className="size-4 text-ink-3 transition group-hover:text-blue" aria-hidden />{l.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex justify-center lg:justify-end">
          <Dazukhan state="thinking" size={260} />
        </div>
      </div>
    </section>
  );
}

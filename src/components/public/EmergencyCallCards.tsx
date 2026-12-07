import { Phone, ShieldAlert, HeartHandshake } from "lucide-react";
import { EMERGENCY } from "@/lib/site";
import { cn } from "@/lib/cn";

/** Large tap-to-call cards for the verified numbers 108 and 102. Deterministic, no AI. */
export function EmergencyCallCards({ className }: { className?: string }) {
  const cards = [
    { ...EMERGENCY.child, icon: HeartHandshake, tone: "from-[#0f8f3d] to-green-ink", ring: "ring-green/30", when: "Ярих хүн хэрэгтэй, айж байна, дарамтад орсон, эсвэл өөр хүүхдэд санаа зовж байвал." },
    { ...EMERGENCY.police, icon: ShieldAlert, tone: "from-red to-red-ink", ring: "ring-red/30", when: "Яг одоо хэн нэгний амь нас, эрүүл мэнд аюулд байвал шууд залга." },
  ];
  return (
    <div className={cn("grid gap-4 md:grid-cols-2", className)}>
      {cards.map((c) => (
        <a
          key={c.number}
          href={`tel:${c.number}`}
          className={cn("group relative flex flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br p-7 text-white shadow-[0_30px_60px_-30px_rgb(11_45_107/0.55)] ring-4 transition duration-300 hover:-translate-y-1 sm:p-9", c.tone, c.ring)}
          aria-label={`${c.number} — ${c.label}. Залгах`}
        >
          <span aria-hidden className="absolute -top-10 -right-10 size-48 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -right-4 -bottom-16 size-40 rounded-full bg-white/10" />
          <span className="relative flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/20"><c.icon className="size-6" aria-hidden /></span>
            <span className="text-lg font-semibold">{c.label}</span>
          </span>
          <span className="relative mt-6 font-display text-[5.5rem] leading-none font-bold tracking-tight sm:text-[7rem]">{c.number}</span>
          <span className="relative mt-3 text-base text-white/90">{c.note}</span>
          <span className="relative mt-2 text-sm text-white/80">{c.when}</span>
          <span className="relative mt-7 inline-flex h-14 w-fit items-center gap-2 rounded-full bg-white px-7 font-semibold text-ink transition group-hover:scale-[1.03]">
            <Phone className="size-5" aria-hidden /> {c.number} руу залгах
          </span>
        </a>
      ))}
    </div>
  );
}

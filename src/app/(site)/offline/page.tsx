import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { EMERGENCY } from "@/lib/site";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { ReloadButton } from "@/components/public/ReloadButton";

export const metadata: Metadata = {
  title: "Интернэт холболтгүй",
  robots: { index: false, follow: false },
};

/** Fallback served by the service worker when a page can't be fetched. Keep it self-contained. */
export default function OfflinePage() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Dazukhan state="resting" size={170} />
      <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink-2 ring-1 ring-line">
        <WifiOff className="size-4 text-orange-ink" aria-hidden /> Офлайн байна
      </span>
      <h1 className="mt-5 text-3xl font-semibold sm:text-5xl">Интернэт холболт тасарсан байна</h1>
      <p className="mt-4 max-w-lg text-lg text-ink-2">Холболтоо шалгаад дахин оролдоорой. Өмнө нь нээж байсан хуудсууд офлайн үед ч харагдаж болно.</p>
      <ReloadButton />
      <div className="mt-10 w-full max-w-md rounded-[var(--radius-card)] bg-white p-5 text-left ring-1 ring-line">
        <p className="font-semibold">Яаралтай тусламж хэрэгтэй юу?</p>
        <p className="mt-1 text-sm text-ink-2">Утсаар интернэтгүйгээр залгах боломжтой:</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[EMERGENCY.child, EMERGENCY.police].map((e) => (
            <a key={e.number} href={`tel:${e.number}`} className="rounded-2xl bg-paper p-3 hover:bg-paper-2">
              <span className="block font-display text-2xl font-bold">{e.number}</span>
              <span className="text-xs text-ink-3">{e.label}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

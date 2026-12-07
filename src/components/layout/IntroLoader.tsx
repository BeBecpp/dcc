"use client";
import { useEffect, useState } from "react";

/** Official mark split into its six coloured elements (see scripts/build-logo-assets.py). */
const PARTS = [
  { src: "/brand/mark-part-0.png", x: 0, y: 1, w: 188, h: 254, from: "translate(-40px, 30px)" },
  { src: "/brand/mark-part-1.png", x: 110, y: 1, w: 204, h: 255, from: "translate(-20px, 40px)" },
  { src: "/brand/mark-part-2.png", x: 346, y: 0, w: 242, h: 124, from: "translate(0, -40px)" },
  { src: "/brand/mark-part-3.png", x: 346, y: 133, w: 242, h: 124, from: "translate(0, 40px)" },
  { src: "/brand/mark-part-4.png", x: 605, y: 72, w: 189, h: 185, from: "translate(40px, 30px)" },
  { src: "/brand/mark-part-5.png", x: 614, y: 1, w: 180, h: 77, from: "translate(40px, -30px)" },
];

/**
 * First-visit logo assembly (~1 s). Never blocks content: the page renders
 * underneath; skipped for returning visitors (sessionStorage) and for
 * reduced-motion users (CSS hides the overlay).
 */
export function IntroLoader() {
  const [phase, setPhase] = useState<"off" | "in" | "assembled" | "leaving">("off");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("dcc-intro") === "1") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    } catch {
      return;
    }
    // The "seen" flag is written when the animation finishes, so a re-run of
    // this effect (e.g. React strict mode) restarts it instead of leaving the
    // overlay stuck on screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase("in");
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setPhase("assembled")));
    const t1 = setTimeout(() => setPhase("leaving"), 1050);
    const t2 = setTimeout(() => {
      setPhase("off");
      try { sessionStorage.setItem("dcc-intro", "1"); } catch { /* storage unavailable */ }
    }, 1450);
    return () => { cancelAnimationFrame(raf); clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === "off") return null;
  const assembled = phase !== "in";
  return (
    <div
      aria-hidden
      className="intro-overlay"
      style={{ opacity: phase === "leaving" ? 0 : 1, transition: "opacity .4s ease", pointerEvents: "none" }}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative" style={{ width: 794 * 0.32, height: 257 * 0.32, transform: phase === "leaving" ? "scale(1.08)" : "scale(1)", transition: "transform .4s cubic-bezier(.22,1,.36,1)" }}>
          {PARTS.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={p.src}
              src={p.src}
              alt=""
              width={p.w}
              height={p.h}
              style={{
                position: "absolute",
                left: `${(p.x / 794) * 100}%`,
                top: `${(p.y / 257) * 100}%`,
                width: `${(p.w / 794) * 100}%`,
                height: `${(p.h / 257) * 100}%`,
                opacity: assembled ? 1 : 0,
                transform: assembled ? "none" : `${p.from} scale(.85)`,
                transition: `opacity .45s ease ${i * 75}ms, transform .6s cubic-bezier(.22,1,.36,1) ${i * 75}ms`,
              }}
            />
          ))}
        </div>
        <p className="font-display text-sm font-medium tracking-[0.2em] text-ink-3 uppercase" style={{ opacity: assembled ? 1 : 0, transition: "opacity .4s ease .5s" }}>
          Хүүхдийн Зөвлөл
        </p>
      </div>
    </div>
  );
}

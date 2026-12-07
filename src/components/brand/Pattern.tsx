import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Official brand pattern artwork (from the council's identity files):
 * figures built from the МХЗ strokes. Decorative only.
 */
const PATTERNS = {
  "strip-color": { w: 2400, h: 339 },
  "strip-gradient": { w: 2400, h: 339 },
  "block-color": { w: 2000, h: 569 },
  "block-gradient": { w: 2000, h: 569 },
  "block-gradient-outline": { w: 2000, h: 573 },
  "grid-color": { w: 2000, h: 1529 },
  "grid-outline": { w: 2000, h: 1530 },
  "grid-gradient-outline": { w: 2000, h: 1530 },
  "grid-gray": { w: 2000, h: 1529 },
  "long-gradient": { w: 3000, h: 213 },
  "long-gray": { w: 3000, h: 213 },
  "hero-crop": { w: 1800, h: 1422 },
} as const;
export type PatternName = keyof typeof PATTERNS;

export function BrandArt({ name, className, sizes = "100vw", priority }: { name: PatternName; className?: string; sizes?: string; priority?: boolean }) {
  const p = PATTERNS[name];
  return <Image src={`/brand/pattern/${name}.webp`} alt="" aria-hidden width={p.w} height={p.h} sizes={sizes} priority={priority} className={cn("pointer-events-none select-none", className)} />;
}

/** Tiled background version of the pattern (CSS), for large surfaces. */
export function BrandPattern({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{
        backgroundImage: `url(/brand/pattern/${tone === "dark" ? "grid-outline" : "grid-gray"}.webp)`,
        backgroundSize: "720px auto",
        backgroundRepeat: "repeat",
        opacity: tone === "dark" ? 0.18 : 0.9,
        mixBlendMode: tone === "dark" ? "screen" : "normal",
      }}
    />
  );
}

/**
 * The outline brand pattern tiled across a surface and flowing slowly in one
 * direction. The layer is one tile larger than its box and moves by exactly
 * one tile, so the loop is seamless; transform-only, so it stays on the GPU.
 * Stops for visitors who prefer reduced motion.
 */
export function BrandFlow({ className, opacity = 0.14, tile = 560, duration = 60 }: { className?: string; opacity?: number; tile?: number; duration?: number }) {
  const h = Math.round((tile * PATTERNS["grid-outline"].h) / PATTERNS["grid-outline"].w);
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} style={{ opacity }}>
      <div
        className="brand-flow absolute"
        style={{
          top: -h,
          left: -tile,
          right: 0,
          bottom: 0,
          backgroundImage: "url(/brand/pattern/grid-outline.webp)",
          backgroundSize: `${tile}px ${h}px`,
          backgroundRepeat: "repeat",
          ["--flow-x" as string]: `${tile}px`,
          ["--flow-y" as string]: `${h}px`,
          ["--flow-dur" as string]: `${duration}s`,
        }}
      />
    </div>
  );
}

/** Six-colour rule taken from the logo strokes. */
export function BrandRule({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex h-1.5 w-24 overflow-hidden rounded-full", className)}>
      <span className="flex-1 bg-green" />
      <span className="flex-1 bg-orange" />
      <span className="flex-1 bg-blue" />
      <span className="flex-1 bg-purple" />
      <span className="flex-1 bg-red" />
      <span className="flex-1 bg-sky" />
    </div>
  );
}

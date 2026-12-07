"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { ArrowUpRight, MapPin, Users, Maximize2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MAP_VIEWBOX, MAP_ATTRIBUTION, SOUM_SHAPES, AIMAG_OUTLINE } from "./soum-shapes";
import { cn } from "@/lib/cn";

export type MapSoum = {
  slug: string;
  name: string;
  councilName: string;
  population: number | null;
  areaKm2: number | null;
  intro: string | null;
};

const TINT: Record<string, { fill: string; text: string; dot: string }> = {
  darkhan: { fill: "#15489c", text: "text-blue", dot: "bg-blue" },
  khongor: { fill: "#13b24c", text: "text-green-ink", dot: "bg-green" },
  orkhon: { fill: "#f5841c", text: "text-orange-ink", dot: "bg-orange" },
  "sharyn-gol": { fill: "#a53e99", text: "text-purple", dot: "bg-purple" },
};

const nf = new Intl.NumberFormat("mn-MN");

/**
 * Interactive Darkhan-Uul soum map. SVG paths with keyboard focus, hover and
 * tap selection; a details panel (bottom sheet on mobile) and a plain list
 * that works without the map for screen-reader and keyboard users.
 */
export function DarkhanMap({ soums, populationSource }: { soums: MapSoum[]; populationSource?: string }) {
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const titleId = useId();
  const current = soums.find((s) => s.slug === (active ?? hover)) ?? null;
  const shown = soums.filter((s) => SOUM_SHAPES[s.slug]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
      <figure className="relative">
        <div className="relative aspect-[1000/1217] w-full max-w-[34rem] mx-auto">
          <svg viewBox={MAP_VIEWBOX} className="h-full w-full overflow-visible" role="group" aria-labelledby={titleId}>
            <title id={titleId}>Дархан-Уул аймгийн сумдын газрын зураг</title>
            <defs>
              <filter id="map-shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#0b2d6b" floodOpacity="0.18" />
              </filter>
              <pattern id="map-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
                <line x1="0" y1="0" x2="0" y2="14" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="5" />
              </pattern>
            </defs>
            <path d={AIMAG_OUTLINE} fill="#f2ede1" stroke="#ddd5c4" strokeWidth="6" filter="url(#map-shadow)" />
            {shown.map((s) => {
              const shape = SOUM_SHAPES[s.slug];
              const tint = TINT[s.slug] ?? TINT.darkhan;
              const on = (active ?? hover) === s.slug;
              const dim = (active ?? hover) !== null && !on;
              return (
                <g key={s.slug}>
                  <path
                    d={shape.d}
                    tabIndex={0}
                    role="button"
                    aria-pressed={active === s.slug}
                    aria-label={`${s.name} сум${s.population ? `, хүн ам ${nf.format(s.population)}` : ""}`}
                    fill={tint.fill}
                    fillOpacity={on ? 1 : dim ? 0.35 : 0.82}
                    stroke="#faf7f0"
                    strokeWidth={on ? 10 : 5}
                    strokeLinejoin="round"
                    className="cursor-pointer outline-none transition-[fill-opacity,stroke-width] duration-300 focus-visible:[stroke:#2d93d1] focus-visible:[stroke-width:12]"
                    onMouseEnter={() => setHover(s.slug)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(s.slug)}
                    onBlur={() => setHover(null)}
                    onClick={() => setActive((a) => (a === s.slug ? null : s.slug))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive((a) => (a === s.slug ? null : s.slug)); }
                      if (e.key === "Escape") setActive(null);
                    }}
                  />
                  {on && <path d={shape.d} fill="url(#map-hatch)" pointerEvents="none" />}
                </g>
              );
            })}
            {shown.map((s) => {
              const [x, y] = SOUM_SHAPES[s.slug].label;
              const small = s.slug === "darkhan" || s.slug === "sharyn-gol";
              return (
                <g key={`l-${s.slug}`} pointerEvents="none" transform={`translate(${x} ${y})`}>
                  <circle r={small ? 9 : 11} fill="#faf7f0" />
                  <text y={small ? -22 : -26} textAnchor="middle" className="font-display" fontSize={small ? 34 : 44} fontWeight={700} fill="#ffffff" stroke="#0e1a33" strokeOpacity="0.35" strokeWidth="8" paintOrder="stroke">
                    {s.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <figcaption className="mt-4 text-center text-xs text-ink-3">{MAP_ATTRIBUTION}</figcaption>
      </figure>

      <div className="flex flex-col gap-5">
        <div className="relative min-h-[15rem] overflow-hidden rounded-[var(--radius-card)] bg-white p-7 shadow-[0_30px_80px_-40px_rgb(11_45_107/0.35)] ring-1 ring-line" aria-live="polite">
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div key={current.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                <div className="flex items-center gap-2">
                  <span className={cn("size-2.5 rounded-full", TINT[current.slug]?.dot)} />
                  <p className="eyebrow">{current.name} сум</p>
                </div>
                <h3 className="mt-3 text-2xl font-semibold leading-tight">{current.councilName}</h3>
                {current.intro && <p className="mt-3 line-clamp-3 text-ink-2">{current.intro}</p>}
                <dl className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-paper p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-3"><Users className="size-3.5" aria-hidden />Хүн ам</dt>
                    <dd className="mt-1 font-display text-2xl font-semibold">{current.population ? nf.format(current.population) : "—"}</dd>
                  </div>
                  <div className="rounded-2xl bg-paper p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-3"><Maximize2 className="size-3.5" aria-hidden />Талбай</dt>
                    <dd className="mt-1 font-display text-2xl font-semibold">{current.areaKm2 ? `${nf.format(current.areaKm2)} км²` : "—"}</dd>
                  </div>
                </dl>
                <Link href={`/councils/${current.slug}`} className="mt-6 inline-flex items-center gap-1.5 font-semibold text-blue hover:underline">
                  Зөвлөлийн хуудас <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full flex-col justify-center">
                <MapPin className="size-8 text-orange" aria-hidden />
                <h3 className="mt-4 text-2xl font-semibold">Сумаа сонгоорой</h3>
                <p className="mt-2 text-ink-2">Газрын зураг дээрх сум дээр дарж, тухайн сумын Хүүхдийн зөвлөлтэй танилцана уу.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ul className="grid gap-2 sm:grid-cols-2" aria-label="Сумдын жагсаалт">
          {soums.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/councils/${s.slug}`}
                onMouseEnter={() => setHover(s.slug)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(s.slug)}
                onBlur={() => setHover(null)}
                className={cn(
                  "group flex items-center justify-between rounded-2xl border border-line bg-white/70 px-4 py-3.5 transition hover:border-ink-3 hover:bg-white",
                  (active ?? hover) === s.slug && "border-ink-3 bg-white",
                )}
              >
                <span className="flex items-center gap-3">
                  <span className={cn("size-3 rounded-full", TINT[s.slug]?.dot ?? "bg-blue")} />
                  <span className="font-semibold">{s.name}</span>
                </span>
                <span className="text-sm text-ink-3 tabular-nums">{s.population ? nf.format(s.population) : ""}</span>
              </Link>
            </li>
          ))}
        </ul>
        {populationSource && <p className="text-xs text-ink-3">{populationSource}</p>}
      </div>
    </div>
  );
}

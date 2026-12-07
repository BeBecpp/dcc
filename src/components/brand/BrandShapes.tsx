import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * Slowly drifting brand shapes for the blue sections: the six strokes of the
 * council mark (Г, Л, chevrons, ring, hook) plus rhombuses and dots, in the
 * brand palette. Pure CSS animation (no JS, no layout work), decorative only,
 * and frozen for visitors who prefer reduced motion.
 */

type Shape = "g" | "l" | "v" | "caret" | "ring" | "hook" | "rhombus" | "rhombus-o" | "dot";

// Brand palette without the section blue itself (it would vanish).
const COLORS = ["#13b24c", "#f5841c", "#a53e99", "#e52027", "#2d93d1", "#ffffff", "#f5841c", "#2d93d1"];
const SHAPES: Shape[] = ["g", "l", "v", "caret", "ring", "hook", "rhombus", "rhombus-o", "dot", "rhombus", "v", "dot"];

const STROKE = { fill: "none", strokeWidth: 16, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Glyph({ shape, color }: { shape: Shape; color: string }) {
  switch (shape) {
    case "g":
      return <path d="M24 90 L44 30 Q50 14 66 14 L78 14" stroke={color} {...STROKE} />;
    case "l":
      return <path d="M18 90 L40 28 Q46 12 60 12 L74 12 L74 90" stroke={color} {...STROKE} />;
    case "v":
      return <path d="M12 30 L44 62 Q50 68 56 62 L88 30" stroke={color} {...STROKE} />;
    case "caret":
      return <path d="M12 70 L44 38 Q50 32 56 38 L88 70" stroke={color} {...STROKE} />;
    case "ring":
      return <path d="M50 14 A36 36 0 1 1 14 50" stroke={color} {...STROKE} />;
    case "hook":
      return <path d="M10 30 L56 30 Q86 30 90 62" stroke={color} {...STROKE} />;
    case "rhombus":
      return <rect x="25" y="25" width="50" height="50" rx="9" transform="rotate(45 50 50)" fill={color} />;
    case "rhombus-o":
      return <rect x="24" y="24" width="52" height="52" rx="10" transform="rotate(45 50 50)" stroke={color} {...STROKE} strokeWidth={12} />;
    case "dot":
      return <circle cx="50" cy="50" r="20" fill={color} />;
  }
}

// Deterministic pseudo-random numbers, so server and client render the same layout.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Item = { shape: Shape; color: string; style: CSSProperties; mobile: boolean };

function layout(count: number, seed: number): Item[] {
  const r = rng(seed);
  const cols = Math.ceil(Math.sqrt(count * 1.6));
  const rows = Math.ceil(count / cols);
  const items: Item[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    // Jittered grid keeps the shapes spread out without obvious rows.
    const left = ((col + 0.15 + r() * 0.7) / cols) * 100;
    const top = ((row + 0.15 + r() * 0.7) / rows) * 100;
    const size = 3.2 + r() * 4.4;
    const r0 = Math.round(r() * 360);
    const spin = (r() < 0.5 ? -1 : 1) * (20 + r() * 50);
    items.push({
      shape: SHAPES[Math.floor(r() * SHAPES.length)],
      color: COLORS[Math.floor(r() * COLORS.length)],
      mobile: i % 2 === 0,
      style: {
        left: `${left.toFixed(2)}%`,
        top: `${top.toFixed(2)}%`,
        width: `${size.toFixed(2)}rem`,
        height: `${size.toFixed(2)}rem`,
        opacity: +(0.35 + r() * 0.45).toFixed(2),
        "--r0": `${r0}deg`,
        "--r1": `${Math.round(r0 + spin)}deg`,
        "--dx": `${Math.round((r() - 0.5) * 90)}px`,
        "--dy": `${Math.round((r() - 0.5) * 90)}px`,
        "--dur": `${(14 + r() * 16).toFixed(1)}s`,
        "--delay": `${(-r() * 30).toFixed(1)}s`,
      } as CSSProperties,
    });
  }
  return items;
}

export function BrandShapes({
  count = 22,
  seed = 7,
  className,
  intensity = 0.32,
}: {
  count?: number;
  seed?: number;
  className?: string;
  /** Overall opacity of the layer, so text above stays readable. */
  intensity?: number;
}) {
  const items = layout(count, seed);
  return (
    <div aria-hidden className={cn("brand-shapes pointer-events-none absolute inset-0 overflow-hidden", className)} style={{ opacity: intensity }}>
      {items.map((it, i) => (
        <svg key={i} viewBox="0 0 100 100" className={cn("brand-shape", !it.mobile && "max-sm:hidden")} style={it.style}>
          <Glyph shape={it.shape} color={it.color} />
        </svg>
      ))}
    </div>
  );
}

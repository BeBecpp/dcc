import Image from "next/image";
import { cn } from "@/lib/cn";

/** The council's official mascot, «Дазухан». Also the name of the website assistant. */
export const MASCOT_NAME = "Дазухан";

export type MascotState = "idle" | "greeting" | "listening" | "thinking" | "helping" | "celebrating" | "error" | "resting";

const RATIO = 598 / 383;

/**
 * Official mascot artwork with light CSS motion per state. The artwork itself
 * is never altered; states only move, tilt or dim the figure.
 */
export function Dazukhan({ state = "idle", size = 120, className, title, priority }: { state?: MascotState; size?: number; className?: string; title?: string; priority?: boolean }) {
  const width = Math.round(size / RATIO);
  return (
    <span
      className={cn(
        "relative inline-block shrink-0 select-none",
        state === "idle" && "mascot-idle",
        state === "greeting" && "mascot-greeting",
        state === "listening" && "mascot-listening",
        state === "thinking" && "mascot-thinking",
        state === "helping" && "mascot-idle",
        state === "celebrating" && "mascot-celebrating",
        state === "error" && "opacity-80 grayscale-[35%]",
        state === "resting" && "opacity-90",
        className,
      )}
      style={{ width, height: size }}
    >
      <Image src="/mascot/dazukhan.png" alt={title ?? ""} aria-hidden={title ? undefined : true} width={383} height={598} priority={priority} className="h-full w-full object-contain drop-shadow-[0_14px_18px_rgb(11_45_107/0.18)]" sizes={`${width}px`} />
      {state === "thinking" && (
        <span aria-hidden className="mascot-dots absolute -top-1 -right-3 flex gap-1 rounded-full bg-white px-2 py-1 shadow ring-1 ring-line">
          <span className="size-1.5 rounded-full bg-blue" /><span className="size-1.5 rounded-full bg-orange" /><span className="size-1.5 rounded-full bg-green" />
        </span>
      )}
    </span>
  );
}

/** Round avatar (face crop) for chat bubbles and small UI. */
export function DazukhanAvatar({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-sky/25 to-blue/15 ring-1 ring-white", className)} style={{ width: size, height: size }}>
      <Image src="/mascot/dazukhan-face.png" alt="" aria-hidden width={192} height={192} className="h-[118%] w-[118%] max-w-none translate-y-[6%] object-contain" />
    </span>
  );
}

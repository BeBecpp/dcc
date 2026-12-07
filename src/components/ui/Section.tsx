import { cn } from "@/lib/cn";
import { BrandFlow, BrandRule } from "@/components/brand/Pattern";
import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, intro, action, className, id }: { eyebrow?: string; title: ReactNode; intro?: ReactNode; action?: ReactNode; className?: string; id?: string }) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <div className="mb-4 flex items-center gap-3">
            <BrandRule className="w-10" />
            <p className="eyebrow">{eyebrow}</p>
          </div>
        )}
        <h2 id={id} className="text-3xl leading-[1.1] font-semibold text-ink sm:text-4xl lg:text-[2.75rem]">{title}</h2>
        {intro && <p className="mt-4 text-lg leading-relaxed text-ink-2">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children, tone = "paper" }: { eyebrow?: string; title: ReactNode; intro?: ReactNode; children?: ReactNode; tone?: "paper" | "blue" }) {
  const dark = tone === "blue";
  return (
    <section className={cn("relative overflow-hidden", dark ? "bg-blue-deep text-white" : "bg-paper-2")}>
      {dark && <BrandFlow />}
      <div className="container-x relative py-16 sm:py-20 lg:py-24">
        {eyebrow && (
          <div className="mb-5 flex items-center gap-3">
            <BrandRule className="w-10" />
            <p className={cn("eyebrow", dark && "text-white/70")}>{eyebrow}</p>
          </div>
        )}
        <h1 className="max-w-4xl text-4xl leading-[1.05] font-semibold sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className={cn("mt-6 max-w-2xl text-lg leading-relaxed", dark ? "text-white/80" : "text-ink-2")}>{intro}</p>}
        {children}
      </div>
      <div aria-hidden className="absolute right-0 bottom-0 left-0 flex h-1.5">
        <span className="flex-1 bg-green" /><span className="flex-1 bg-orange" /><span className="flex-1 bg-blue" /><span className="flex-1 bg-purple" /><span className="flex-1 bg-red" /><span className="flex-1 bg-sky" />
      </div>
    </section>
  );
}

export function EmptyState({ title, body, action, mascot }: { title: string; body?: ReactNode; action?: ReactNode; mascot?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-line bg-white/60 px-6 py-14 text-center">
      {mascot}
      <h3 className="mt-4 text-xl font-semibold">{title}</h3>
      {body && <p className="mt-2 max-w-md text-ink-3">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "blue" | "green" | "orange" | "red" | "purple"; className?: string }) {
  const tones = {
    neutral: "bg-paper-2 text-ink-2",
    blue: "bg-blue/10 text-blue-deep",
    green: "bg-green/12 text-green-ink",
    orange: "bg-orange/15 text-orange-ink",
    red: "bg-red/10 text-red-ink",
    purple: "bg-purple/10 text-purple",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone], className)}>{children}</span>;
}

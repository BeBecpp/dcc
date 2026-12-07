"use client";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { PHOTOS } from "@/lib/photos";

const ease = [0.22, 1, 0.36, 1] as const;

/** Hero collage: real council photos, the official pattern and «Дазухан», with gentle parallax. */
export function HeroArt() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yBack = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  const yFront = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);
  const init = (_d: number, x = 0, y = 30) => ({ opacity: 0, x, y, scale: 0.96 });
  // Same initial markup on server and client; reduced motion only makes transitions instant.
  const tr = (t: object) => (reduce ? { duration: 0 } : t);

  return (
    <div ref={ref} className="relative mx-auto aspect-[1/1.02] w-full max-w-[38rem]">
      <motion.div style={{ y: yBack }} className="absolute inset-0">
        <motion.div
          initial={init(0, 40)}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          transition={tr({ duration: 0.9, delay: 0.1, ease })}
          className="absolute top-0 right-0 w-[78%] overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(11_45_107/0.55)] ring-1 ring-black/5"
        >
          <Image src={PHOTOS.hearts.src} alt={PHOTOS.hearts.alt} width={PHOTOS.hearts.w} height={PHOTOS.hearts.h} priority sizes="(min-width:1024px) 34vw, 80vw" className="aspect-[4/3] h-auto w-full object-cover" />
        </motion.div>
        <motion.div
          initial={init(0, -40)}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          transition={tr({ duration: 0.9, delay: 0.25, ease })}
          className="absolute bottom-[6%] left-0 w-[56%] rotate-[-3deg] overflow-hidden rounded-[1.75rem] border-[6px] border-white shadow-[0_40px_80px_-40px_rgb(11_45_107/0.6)]"
        >
          <Image src={PHOTOS.camp.src} alt={PHOTOS.camp.alt} width={PHOTOS.camp.w} height={PHOTOS.camp.h} sizes="(min-width:1024px) 24vw, 56vw" className="aspect-[4/3] h-auto w-full object-cover" />
        </motion.div>
      </motion.div>

      <motion.div style={{ y: yFront }} className="pointer-events-none absolute inset-0">
        <motion.div
          initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={tr({ duration: 0.8, delay: 0.5, ease })}
          className="absolute top-[4%] left-[12%] grid size-24 place-items-center rounded-full bg-orange text-center font-display text-[0.7rem] leading-tight font-bold text-ink shadow-xl sm:size-28 sm:text-xs"
        >
          ТЭГШ<br />ОРОЛЦОО
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={tr({ duration: 0.9, delay: 0.7, ease })}
          className="absolute right-[2%] bottom-0 flex flex-col items-end"
        >
          <div className="relative mr-10 mb-2 rounded-2xl rounded-br-sm bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-[0_18px_40px_-20px_rgb(11_45_107/0.5)] ring-1 ring-line">
            Сайн уу! Би <span className="text-blue">Дазухан</span> 👋
          </div>
          <Dazukhan state="greeting" size={210} priority />
        </motion.div>
      </motion.div>
    </div>
  );
}

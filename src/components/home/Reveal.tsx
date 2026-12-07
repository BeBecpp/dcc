"use client";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Fades content up when it scrolls into view. Instant (no movement) for reduced-motion users.
 *
 * The rendered element and its initial styles are identical on the server and the client;
 * only the transition differs. Branching the markup on `useReducedMotion()` (null on the
 * server, true on the client) caused a hydration attribute mismatch that React does not
 * patch, which left the content stuck at opacity 0 for reduced-motion users.
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

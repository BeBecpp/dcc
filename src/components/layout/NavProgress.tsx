"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Thin top progress bar for client-side navigations. */
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as HTMLElement | null)?.closest("a");
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      setState("loading");
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((s) => (s === "loading" ? "done" : s));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 350);
  }, [pathname, search]);

  if (state === "idle") return null;
  return (
    <div className="nav-progress" role="progressbar" aria-label="Хуудас ачаалж байна" aria-busy={state === "loading"}>
      <span
        style={{
          transform: state === "loading" ? "scaleX(0.7)" : "scaleX(1)",
          opacity: state === "done" ? 0 : 1,
          transition: state === "loading" ? "transform 8s cubic-bezier(.1,.6,.2,1)" : "transform .2s ease, opacity .3s ease .1s",
        }}
      />
    </div>
  );
}

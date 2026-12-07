"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

export function NavLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative rounded-full px-3.5 py-2 text-[0.92rem] font-medium text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink",
        active && "text-ink after:absolute after:inset-x-3.5 after:-bottom-[1px] after:h-[3px] after:rounded-full after:bg-orange",
        className,
      )}
    >
      {children}
    </Link>
  );
}

"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { signOut } from "@/app/(auth)/actions";
import type { NavItem } from "@/app/admin/_lib/nav";
import { NavIcon } from "./NavIcon";
import { CommandPalette, type PaletteItem } from "./CommandPalette";
import { Toaster } from "./Toaster";

type ShellUser = { name: string; login: string; roleLabels: string[] };

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function Sidebar({ items, pathname, onNavigate }: { items: NavItem[]; pathname: string; onNavigate?: () => void }) {
  const groups = useMemo(() => {
    const map = new Map<string, NavItem[]>();
    for (const it of items) map.set(it.group, [...(map.get(it.group) ?? []), it]);
    return Array.from(map.entries());
  }, [items]);
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-5">
        <Link href="/admin" onClick={onNavigate} className="block" aria-label="Council OS — хянах самбар">
          <Image src="/brand/mhz-logo-full-light.png" alt="" width={1200} height={287} priority className="h-9 w-auto" />
        </Link>
        <p className="mt-3 text-[11px] font-semibold tracking-[0.18em] text-white/50 uppercase">Council OS</p>
      </div>
      <nav aria-label="Удирдлагын цэс" className="flex-1 space-y-5 overflow-y-auto px-3 pb-6">
        {groups.map(([group, list]) => (
          <div key={group}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-[0.14em] text-white/40 uppercase">{group}</p>
            <ul className="space-y-0.5">
              {list.map((it) => {
                const active = isActive(pathname, it.href);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                        active ? "bg-white text-blue-night" : "text-white/80 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <NavIcon module={it.module} className="size-4 shrink-0" />
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div aria-hidden className="flex h-1.5 shrink-0">
        <span className="flex-1 bg-green" /><span className="flex-1 bg-orange" /><span className="flex-1 bg-blue" /><span className="flex-1 bg-purple" /><span className="flex-1 bg-red" /><span className="flex-1 bg-sky" />
      </div>
    </div>
  );
}

export function AdminShell({ items, user, children }: { items: NavItem[]; user: ShellUser; children: ReactNode }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      } else if (e.key === "Escape") {
        setDrawer(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const paletteItems = useMemo<PaletteItem[]>(() => {
    const extra: PaletteItem[] = [];
    if (items.some((i) => i.module === "news")) extra.push({ href: "/admin/news/new", label: "Шинэ мэдээ бичих", group: "Үйлдэл", module: "news", keywords: "create new шинэ" });
    if (items.some((i) => i.module === "events")) extra.push({ href: "/admin/events/new", label: "Шинэ арга хэмжээ үүсгэх", group: "Үйлдэл", module: "events", keywords: "create new шинэ" });
    if (items.some((i) => i.module === "media")) extra.push({ href: "/admin/media", label: "Зураг байршуулах", group: "Үйлдэл", module: "media", keywords: "upload зураг" });
    if (items.some((i) => i.module === "users")) extra.push({ href: "/admin/users#create", label: "Шинэ бүртгэл үүсгэх", group: "Үйлдэл", module: "users", keywords: "create account хэрэглэгч" });
    return [...items, ...extra];
  }, [items]);

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh bg-blue-night text-white lg:block">
        <Sidebar items={items} pathname={pathname} />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Удирдлагын цэс">
          <div className="absolute inset-0 bg-blue-night/60 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-[17.5rem] max-w-[85vw] animate-rise bg-blue-night text-white shadow-2xl">
            <button type="button" autoFocus onClick={() => setDrawer(false)} className="absolute top-5 right-4 rounded-full p-1.5 text-white/80 hover:bg-white/10" aria-label="Цэс хаах">
              <X className="size-5" aria-hidden />
            </button>
            <Sidebar items={items} pathname={pathname} onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-line bg-paper/90 px-3 backdrop-blur sm:px-6">
          <button type="button" onClick={() => setDrawer(true)} className="rounded-full p-2 text-ink hover:bg-paper-2 lg:hidden" aria-label="Цэс нээх">
            <Menu className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setPalette(true)}
            className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-4 text-sm text-ink-3 ring-1 ring-line hover:ring-ink-3 sm:max-w-sm"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <Search className="size-4 shrink-0" aria-hidden />
            <span className="truncate">Хайх, шилжих…</span>
            <kbd className="ml-auto hidden rounded-md bg-paper-2 px-1.5 py-0.5 text-[11px] font-semibold sm:inline">⌘K / Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            <Link href="/" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink-2 hover:bg-paper-2 hover:text-ink sm:inline-flex">
              <ExternalLink className="size-4" aria-hidden />
              Сайт руу
            </Link>
            <div className="hidden text-right leading-tight md:block">
              <p className="max-w-[14rem] truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="max-w-[14rem] truncate text-xs text-ink-3">{user.roleLabels.join(", ") || user.login}</p>
            </div>
            <span aria-hidden className="grid size-9 place-items-center rounded-full bg-blue text-sm font-bold text-white">{user.name.slice(0, 1).toUpperCase()}</span>
            <form action={signOut}>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink-2 hover:bg-paper-2 hover:text-ink" title="Гарах">
                <LogOut className="size-4" aria-hidden />
                <span className="hidden sm:inline">Гарах</span>
              </button>
            </form>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>

      {palette && <CommandPalette items={paletteItems} onClose={() => setPalette(false)} />}
      <Toaster />
    </div>
  );
}

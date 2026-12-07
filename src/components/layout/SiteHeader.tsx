import Link from "next/link";
import { Search, UserRound, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { MAIN_NAV } from "@/lib/site";
import { getSessionUser } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/roles";
import { buttonClass } from "@/components/ui/Button";
import { MobileNav } from "./MobileNav";
import { NavLink } from "./NavLink";

export async function SiteHeader() {
  const user = await getSessionUser();
  const staff = user ? isStaff(user.roles) : false;
  return (
    <header data-site-header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Үндсэн агуулга руу шилжих
      </a>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Үндсэн цэс" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/search" className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-paper-2" aria-label="Хайх">
            <Search className="size-5" aria-hidden />
          </Link>
          {staff && (
            <Link href="/admin" className="hidden size-10 place-items-center rounded-full text-ink-2 hover:bg-paper-2 sm:grid" aria-label="Удирдлагын самбар">
              <LayoutDashboard className="size-5" aria-hidden />
            </Link>
          )}
          {user ? (
            <Link href="/account" className="hidden size-10 place-items-center rounded-full bg-blue/10 text-blue-deep hover:bg-blue/15 sm:grid" aria-label="Миний хуудас">
              <UserRound className="size-5" aria-hidden />
            </Link>
          ) : (
            <Link href="/login" className="hidden px-3 text-sm font-semibold text-ink-2 hover:text-ink sm:inline">Нэвтрэх</Link>
          )}
          <Link href="/join" className={buttonClass("accent", "sm", "hidden sm:inline-flex")}>Нэгдэх</Link>
          <MobileNav signedIn={!!user} staff={staff} />
        </div>
      </div>
    </header>
  );
}

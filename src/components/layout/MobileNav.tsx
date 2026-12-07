"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { Menu, X, Phone } from "lucide-react";
import { MAIN_NAV, EMERGENCY } from "@/lib/site";
import { buttonClass } from "@/components/ui/Button";

export function MobileNav({ signedIn, staff }: { signedIn: boolean; staff: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="grid size-10 place-items-center rounded-full text-ink hover:bg-paper-2 lg:hidden" aria-label="Цэс нээх">
        <Menu className="size-6" aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-sm data-[state=open]:animate-[rise_.2s_ease-out]" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-[80] flex w-[min(24rem,100%)] flex-col bg-paper p-6 shadow-2xl focus:outline-none">
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-display text-lg font-semibold">Цэс</Dialog.Title>
            <Dialog.Close className="grid size-10 place-items-center rounded-full hover:bg-paper-2" aria-label="Цэс хаах">
              <X className="size-6" aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Сайтын үндсэн хэсгүүд</Dialog.Description>
          <nav aria-label="Гар утасны цэс" className="mt-6 flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {[{ href: "/", label: "Нүүр" }, ...MAIN_NAV, { href: "/feedback", label: "Санал хүсэлт" }, { href: "/help", label: "Тусламж" }, { href: "/contact", label: "Холбоо барих" }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="block rounded-2xl px-4 py-3 font-display text-xl font-medium hover:bg-paper-2 aria-[current=page]:bg-blue/10 aria-[current=page]:text-blue-deep">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-3 border-t border-line pt-5">
            <Link href="/join" className={buttonClass("accent", "lg", "w-full")}>Гишүүн болох</Link>
            <div className="grid grid-cols-2 gap-3">
              <Link href={signedIn ? "/account" : "/login"} className={buttonClass("secondary", "md", "w-full")}>{signedIn ? "Миний хуудас" : "Нэвтрэх"}</Link>
              {staff ? <Link href="/admin" className={buttonClass("secondary", "md", "w-full")}>Удирдлага</Link> : <Link href="/register" className={buttonClass("secondary", "md", "w-full")}>Бүртгүүлэх</Link>}
            </div>
            <a href={`tel:${EMERGENCY.child.number}`} className="flex items-center gap-3 rounded-2xl bg-red/8 px-4 py-3 text-sm font-semibold text-red-ink">
              <Phone className="size-4" aria-hidden /> Тусламж хэрэгтэй юу? {EMERGENCY.child.number} — {EMERGENCY.child.label}
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

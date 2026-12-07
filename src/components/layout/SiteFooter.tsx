import Link from "next/link";
import Image from "next/image";
import { Phone } from "lucide-react";
import { FOOTER_NAV, SITE, EMERGENCY } from "@/lib/site";
import { BrandPattern } from "@/components/brand/Pattern";
import { getSettings } from "@/lib/data/public";

export async function SiteFooter() {
  const settings = await getSettings();
  const email = typeof settings["org.contact_email"] === "string" ? (settings["org.contact_email"] as string) : null;
  const facebook = typeof settings["org.facebook_url"] === "string" ? (settings["org.facebook_url"] as string) : null;
  return (
    <footer data-site-footer className="relative mt-24 overflow-hidden bg-blue-night text-white">
      <BrandPattern tone="dark" />
      <div className="container-x relative grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr] lg:py-20">
        <div>
          <div className="inline-flex rounded-2xl bg-paper px-4 py-3">
            <Image src="/brand/mhz-logo-horizontal.png" alt="Монголын Хүүхдийн Зөвлөл" width={1332} height={281} className="h-9 w-auto" />
          </div>
          <p className="mt-6 font-display text-2xl leading-tight font-semibold">{SITE.name}</p>
          <p className="mt-2 text-white/70">{SITE.slogan}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {[EMERGENCY.child, EMERGENCY.police].map((e) => (
              <a key={e.number} href={`tel:${e.number}`} className="group flex items-center gap-3 rounded-2xl bg-white/8 p-4 ring-1 ring-white/10 hover:bg-white/12">
                <span className="grid size-11 place-items-center rounded-xl bg-orange font-display text-lg font-bold text-ink">{e.number}</span>
                <span className="text-sm leading-snug">
                  <span className="block font-semibold">{e.label}</span>
                  <span className="text-white/65">{e.note}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
        <div className="grid gap-10 sm:grid-cols-3">
          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className="eyebrow text-white/55">{group.title}</p>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-white/85 hover:text-white hover:underline">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {SITE.name}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {email && <a href={`mailto:${email}`} className="hover:text-white">{email}</a>}
            {facebook && <a href={facebook} rel="noopener noreferrer" target="_blank" className="hover:text-white">Facebook</a>}
            <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" aria-hidden /> Яаралтай: 108 · 102</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import Image from "next/image";
import { Phone } from "lucide-react";
import { FOOTER_NAV, EMERGENCY } from "@/lib/site";
import { BrandShapes } from "@/components/brand/BrandShapes";
import { Logo } from "@/components/brand/Logo";
import { contentValue } from "@/lib/content";
import { getSettings } from "@/lib/data/public";

export async function SiteFooter() {
  const settings = await getSettings();
  const email = typeof settings["org.contact_email"] === "string" ? (settings["org.contact_email"] as string) : null;
  const facebook = typeof settings["org.facebook_url"] === "string" ? (settings["org.facebook_url"] as string) : null;
  const name = contentValue(settings, "org.name");
  const slogan = contentValue(settings, "org.slogan");
  const tagline = contentValue(settings, "footer.tagline");
  return (
    <footer data-site-footer className="relative mt-24 overflow-hidden bg-blue text-white">
      <BrandShapes count={26} seed={3} intensity={0.45} />
      <div className="container-x relative grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr] lg:py-20">
        <div>
          {/* Full-colour lockup on white: the mark's blue strokes would vanish on the brand-blue footer. */}
          <div className="inline-flex rounded-2xl bg-white px-5 py-4 shadow-[0_20px_40px_-24px_rgb(7_29_71/0.6)]">
            <Logo className="[&_img]:h-11 sm:[&_img]:h-12" />
          </div>
          <Image src="/brand/slogan-light.webp" alt={slogan} width={1892} height={376} sizes="20rem" className="mt-8 h-auto w-72 sm:w-80" />
          {tagline && <p className="mt-5 max-w-md text-white/75">{tagline}</p>}
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {[EMERGENCY.child, EMERGENCY.police].map((e) => (
              <a key={e.number} href={`tel:${e.number}`} className="group flex items-center gap-3 rounded-2xl bg-white/8 p-4 ring-1 ring-white/10 hover:bg-white/12">
                <span className="grid size-11 place-items-center rounded-xl bg-orange font-display text-lg font-bold text-ink">{e.number}</span>
                <span className="text-sm leading-snug">
                  <span className="block font-semibold">{e.label}</span>
                  <span className="text-white/80">{e.note}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
        <div className="grid gap-10 sm:grid-cols-3">
          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className="eyebrow text-white/80">{group.title}</p>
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
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-white/80 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {name}</p>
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

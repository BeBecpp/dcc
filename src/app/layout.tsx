import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Golos_Text, Montserrat } from "next/font/google";
import { SITE } from "@/lib/site";
import { contentValue } from "@/lib/content";
import { getSettings } from "@/lib/data/public";
import { SITE_URL } from "@/lib/supabase/public-env";
import { NavProgress } from "@/components/layout/NavProgress";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorker";
import "./globals.css";

// Mongolian Cyrillic needs cyrillic-ext for Ө/ө and Ү/ү.
const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
});
// Headings: Montserrat draws the Mongolian letters Ө ө Ү ү natively (Unbounded has
// no glyphs for them, so the browser substituted a serif fallback).
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

// Name, slogan and description are editable in Council OS → «Сайтын агуулга».
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => ({}));
  const name = contentValue(settings, "org.name");
  const slogan = contentValue(settings, "org.slogan");
  const description = contentValue(settings, "org.description");
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${name} — ${slogan}`, template: `%s · ${SITE.shortName}` },
    description,
    applicationName: SITE.shortName,
    appleWebApp: { capable: true, title: SITE.appName, statusBarStyle: "default" },
    alternates: { canonical: "/" },
    openGraph: { type: "website", locale: "mn_MN", siteName: name, title: name, description },
    twitter: { card: "summary_large_image", title: name, description },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#071d47" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${golos.variable} ${montserrat.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

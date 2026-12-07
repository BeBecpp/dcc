import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Golos_Text, Unbounded } from "next/font/google";
import { SITE } from "@/lib/site";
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
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.name} — ${SITE.slogan}`, template: `%s · ${SITE.shortName}` },
  description: SITE.description,
  applicationName: SITE.shortName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "mn_MN",
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.description },
  formatDetection: { telephone: false },
};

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
    <html lang="mn" className={`${golos.variable} ${unbounded.variable} antialiased`}>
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

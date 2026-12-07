import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NotFoundContent } from "@/components/public/NotFoundContent";

export const metadata: Metadata = {
  title: "Хуудас олдсонгүй",
  robots: { index: false, follow: true },
};

/** Global 404 for URLs that match no route; renders inside the public shell. */
export default function GlobalNotFound() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <NotFoundContent />
      </main>
      <SiteFooter />
    </>
  );
}

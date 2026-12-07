import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { contentValue } from "@/lib/content";
import { getSettings } from "@/lib/data/public";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getSettings().catch(() => ({}));
  return {
    name: contentValue(settings, "org.name"),
    short_name: SITE.shortName,
    description: contentValue(settings, "org.description"),
    lang: "mn",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    theme_color: "#15489c",
    background_color: "#faf7f0",
    categories: ["education", "kids", "social"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Тусламж", short_name: "Тусламж", url: "/help" },
      { name: "Арга хэмжээ", short_name: "Арга хэмжээ", url: "/events" },
      { name: "Мэдээ", short_name: "Мэдээ", url: "/news" },
    ],
  };
}

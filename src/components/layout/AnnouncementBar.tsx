import Link from "next/link";
import { Megaphone, ArrowRight } from "lucide-react";
import { getActiveAnnouncements } from "@/lib/data/public";
import { cn } from "@/lib/cn";

export async function AnnouncementBar() {
  const items = await getActiveAnnouncements();
  const a = items[0];
  if (!a) return null;
  const important = a.level === "important";
  const content = (
    <span className="inline-flex items-center gap-2">
      <Megaphone className="size-4 shrink-0" aria-hidden />
      <span>{a.message}</span>
      {a.link_url && <ArrowRight className="size-4 shrink-0" aria-hidden />}
    </span>
  );
  return (
    <div role="region" aria-label="Зарлал" className={cn("text-sm font-medium", important ? "bg-orange text-ink" : "bg-blue-deep text-white")}>
      <div className="container-x py-2.5 text-center">
        {a.link_url ? <Link href={a.link_url} className="hover:underline">{content}</Link> : content}
      </div>
    </div>
  );
}

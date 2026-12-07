import { Download, ExternalLink, FileSpreadsheet, FileText, FileImage, Link2 } from "lucide-react";
import { publicStorageUrl } from "@/lib/supabase/public-env";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Section";

export type ResourceItem = {
  id: string; title: string; description: string | null; category: string; file_path: string | null; external_url: string | null; publish_at: string | null;
};

function fileIcon(path: string | null) {
  const ext = path?.split(".").pop()?.toLowerCase();
  if (ext && ["xls", "xlsx", "csv", "ods"].includes(ext)) return FileSpreadsheet;
  if (ext && ["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) return FileImage;
  return FileText;
}

function linkFor(r: ResourceItem): { href: string; external: boolean; ext?: string } | null {
  if (r.file_path) return { href: publicStorageUrl("resources", r.file_path), external: false, ext: r.file_path.split(".").pop()?.toUpperCase() };
  if (r.external_url && /^https:\/\//.test(r.external_url)) return { href: r.external_url, external: true };
  return null;
}

/** Resources grouped by category. Files come from the public `resources` bucket. */
export function ResourceList({ items, groupLabel = "Ангилал" }: { items: ResourceItem[]; groupLabel?: string }) {
  const groups = new Map<string, ResourceItem[]>();
  for (const r of items) groups.set(r.category || "Бусад", [...(groups.get(r.category || "Бусад") ?? []), r]);
  return (
    <div className="space-y-12">
      {[...groups.entries()].map(([cat, list]) => (
        <section key={cat} aria-label={`${groupLabel}: ${cat}`}>
          <h2 className="flex items-center gap-3 text-xl font-semibold">{cat}<span className="rounded-full bg-paper-2 px-2.5 py-0.5 text-sm font-semibold text-ink-3">{list.length}</span></h2>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {list.map((r) => {
              const link = linkFor(r);
              const Icon = r.file_path ? fileIcon(r.file_path) : Link2;
              return (
                <li key={r.id} id={`r-${r.id}`} className="scroll-mt-28 rounded-[var(--radius-card)] ring-1 ring-line transition target:ring-4 target:ring-orange/60">
                  <div className="flex h-full gap-5 rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-blue/10 text-blue"><Icon className="size-7" aria-hidden /></span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <h3 className="text-lg font-semibold leading-snug">{r.title}</h3>
                      {r.description && <p className="mt-1 line-clamp-3 text-ink-2">{r.description}</p>}
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                        <span className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
                          {r.publish_at && <time dateTime={r.publish_at}>{formatDate(r.publish_at)}</time>}
                          {link?.ext && <Badge>{link.ext}</Badge>}
                        </span>
                        {link ? (
                          <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-blue px-4 text-sm font-semibold text-white transition hover:bg-blue-deep">
                            {link.external ? <><ExternalLink className="size-4" aria-hidden />Нээх</> : <><Download className="size-4" aria-hidden />Татах</>}
                            <span className="sr-only"> — {r.title}{link.external ? " (шинэ цонхонд)" : ""}</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

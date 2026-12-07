import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { publicStorageUrl } from "@/lib/supabase/public-env";
import { Card, Notice, PageHeader, Pagination } from "@/components/admin/ui";
import { MediaUploader } from "./MediaUploader";
import { getValidConsents } from "./consents-data";

export const metadata: Metadata = { title: "Медиа сан" };
const PAGE = 48;

export default async function MediaPage(props: PageProps<"/admin/media">) {
  await requireStaff(MODULE_ACCESS.media, "/admin/media");
  const sp = await props.searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const supabase = await createClient();
  const [{ data, count }, consents] = await Promise.all([
    supabase.from("media_assets").select("id, path, alt, contains_children, created_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1),
    getValidConsents(supabase),
  ]);
  const items = data ?? [];
  return (
    <>
      <PageHeader title="Медиа сан" description="Сайтад ашиглах зургууд. Хүүхэд харагдах зураг бүр хүчинтэй нийтлэх зөвшөөрөлтэй байх ёстой — өгөгдлийн сан үүнийг шалгана." />
      {sp.deleted && <Notice tone="success" className="mb-4">Зураг устгагдлаа.</Notice>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          {items.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-white/60 px-6 py-14 text-center text-ink-3">Медиа сан хоосон байна. Баруун талын маягтаар эхний зургаа байршуулаарай.</div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/media/${m.id}`} className="group block overflow-hidden rounded-2xl bg-white ring-1 ring-line hover:ring-ink-3">
                    <div className="relative aspect-[4/3] bg-paper-2">
                      <Image src={publicStorageUrl("public-media", m.path)} alt={m.alt} fill unoptimized className="object-cover transition group-hover:scale-[1.02]" />
                      {m.contains_children && (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-green-ink"><ShieldCheck className="size-3" aria-hidden />Зөвшөөрөлтэй</span>
                      )}
                    </div>
                    <p className="line-clamp-2 px-3 py-2 text-xs text-ink-2">{m.alt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Pagination page={page} pageSize={PAGE} total={count ?? 0} hrefFor={(p) => `/admin/media?page=${p}`} />
        </div>
        <Card title="Зураг байршуулах">
          <MediaUploader consents={consents} />
        </Card>
      </div>
    </>
  );
}

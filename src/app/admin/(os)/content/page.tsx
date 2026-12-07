import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { CONTENT_GROUPS } from "@/lib/content";
import { Card, PageHeader } from "@/components/admin/ui";
import { cn } from "@/lib/cn";
import { ContentForm } from "./ContentForm";

export const metadata: Metadata = { title: "Сайтын агуулга" };

export default async function ContentPage({ searchParams }: PageProps<"/admin/content">) {
  await requireStaff(MODULE_ACCESS.content, "/admin/content");
  const { g } = await searchParams;
  const group = CONTENT_GROUPS.find((x) => x.id === g) ?? CONTENT_GROUPS[0];

  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value").in("key", group.fields.map((x) => x.key));
  const saved = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  const rows = group.fields.map((field) => {
    const v = saved[field.key];
    const customised = typeof v === "string" && v.trim() !== "" && v !== field.default;
    return { ...field, value: typeof v === "string" ? v : field.default, customised };
  });

  return (
    <>
      <PageHeader
        title="Сайтын агуулга"
        description="Нүүр хуудас, «Бидний тухай», хөл хэсэг болон байгууллагын ерөнхий мэдээллийг эндээс засна. Холбоо барих мэдээлэл, статистикийг «Тохиргоо» хэсгээс засна."
      />
      <nav aria-label="Агуулгын хэсгүүд" className="mb-6 flex flex-wrap gap-2">
        {CONTENT_GROUPS.map((x) => (
          <Link
            key={x.id}
            href={`/admin/content?g=${x.id}`}
            aria-current={x.id === group.id ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold ring-1 transition",
              x.id === group.id ? "bg-blue text-white ring-blue" : "bg-white text-ink-2 ring-line hover:text-ink",
            )}
          >
            {x.title}
          </Link>
        ))}
      </nav>
      <Card
        title={group.title}
        description={group.description}
        actions={
          <Link href={group.paths[0]} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue hover:underline">
            Сайт дээр харах <ExternalLink className="size-3.5" aria-hidden />
          </Link>
        }
      >
        {/* key forces a fresh form when switching groups */}
        <ContentForm key={group.id} groupId={group.id} fields={rows} />
      </Card>
    </>
  );
}

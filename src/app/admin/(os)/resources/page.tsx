import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, Notice, PageHeader, StatusBadge, TableWrap, Td, Th } from "@/components/admin/ui";
import { RESOURCE_CATEGORY_LABELS } from "../../_lib/labels";

export const metadata: Metadata = { title: "Материал" };

export default async function ResourcesPage(props: PageProps<"/admin/resources">) {
  await requireStaff(MODULE_ACCESS.resources, "/admin/resources");
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("resources").select("id, title, category, is_transparency, file_path, external_url, status, publish_at, updated_at").order("updated_at", { ascending: false }).limit(200);
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Материал" description="Гарын авлага, журам, тайлан зэрэг нээлттэй материал." actions={<ButtonLink href="/admin/resources/new"><Plus className="size-4" aria-hidden />Шинэ материал</ButtonLink>} />
      {sp.deleted && <Notice tone="success" className="mb-4">Материал устгагдлаа.</Notice>}
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Материал алга.</EmptyRow>}>
        <thead><tr><Th>Гарчиг</Th><Th>Ангилал</Th><Th>Төрөл</Th><Th>Төлөв</Th><Th>Шинэчилсэн</Th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-paper/60">
              <Td><Link href={`/admin/resources/${r.id}`} className="font-semibold text-ink hover:text-blue">{r.title}</Link>{r.is_transparency && <Badge tone="purple" className="ml-2">Ил тод байдал</Badge>}</Td>
              <Td>{RESOURCE_CATEGORY_LABELS[r.category as keyof typeof RESOURCE_CATEGORY_LABELS] ?? r.category}</Td>
              <Td>{r.file_path ? "Файл" : "Холбоос"}</Td>
              <Td><StatusBadge status={r.status} publishAt={r.publish_at} /></Td>
              <Td>{formatDateTime(r.updated_at)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </>
  );
}

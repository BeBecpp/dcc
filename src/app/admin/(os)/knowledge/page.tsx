import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyRow, Notice, PageHeader, StatusBadge, TableWrap, Td, Th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "AI мэдлэгийн сан" };

export default async function KnowledgePage(props: PageProps<"/admin/knowledge">) {
  await requireStaff(MODULE_ACCESS.knowledge, "/admin/knowledge");
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("ai_public_knowledge").select("id, title, source_url, status, updated_at").order("updated_at", { ascending: false }).limit(300);
  const rows = data ?? [];
  return (
    <>
      <PageHeader
        title="AI мэдлэгийн сан"
        description="Сайтын туслах «Дазухан» зөвхөн энд нийтлэгдсэн мэдээлэл болон сайтын нийтэд нээлттэй агуулгад тулгуурлан хариулна."
        actions={<ButtonLink href="/admin/knowledge/new"><Plus className="size-4" aria-hidden />Шинэ мэдлэг</ButtonLink>}
      />
      <Notice className="mb-5">OpenRouter үнэгүй загварыг хаасан эсвэл AI туслах унтраалттай үед туслах энэ сангаас шууд хайж, «Түгээмэл асуулт» горимоор хариулна.</Notice>
      {sp.deleted && <Notice tone="success" className="mb-4">Устгагдлаа.</Notice>}
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Мэдлэгийн сан хоосон байна.</EmptyRow>}>
        <thead><tr><Th>Гарчиг</Th><Th>Эх сурвалж</Th><Th>Төлөв</Th><Th>Шинэчилсэн</Th></tr></thead>
        <tbody>
          {rows.map((k) => (
            <tr key={k.id} className="hover:bg-paper/60">
              <Td><Link href={`/admin/knowledge/${k.id}`} className="font-semibold text-ink hover:text-blue">{k.title}</Link></Td>
              <Td className="text-xs">{k.source_url}</Td>
              <Td><StatusBadge status={k.status} /></Td>
              <Td>{formatDateTime(k.updated_at)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, OPPORTUNITY_KIND_LABELS } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyRow, Notice, PageHeader, StatusBadge, TableWrap, Td, Th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Боломжууд" };

export default async function OpportunitiesPage(props: PageProps<"/admin/opportunities">) {
  await requireStaff(MODULE_ACCESS.opportunities, "/admin/opportunities");
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("opportunities").select("id, title, kind, deadline, status, publish_at, soum:soums(name)").order("updated_at", { ascending: false }).limit(200);
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Боломжууд" description="Сайн дурын ажил, төслийн дуудлага, элсэлт зэрэг хүүхдэд нээлттэй боломжууд." actions={<ButtonLink href="/admin/opportunities/new"><Plus className="size-4" aria-hidden />Шинэ боломж</ButtonLink>} />
      {sp.deleted && <Notice tone="success" className="mb-4">Боломж устгагдлаа.</Notice>}
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Боломж алга.</EmptyRow>}>
        <thead><tr><Th>Гарчиг</Th><Th>Төрөл</Th><Th>Сум</Th><Th>Эцсийн хугацаа</Th><Th>Төлөв</Th></tr></thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id} className="hover:bg-paper/60">
              <Td><Link href={`/admin/opportunities/${o.id}`} className="font-semibold text-ink hover:text-blue">{o.title}</Link></Td>
              <Td>{OPPORTUNITY_KIND_LABELS[o.kind]}</Td>
              <Td>{o.soum?.name ?? "Аймгийн хэмжээнд"}</Td>
              <Td>{o.deadline ? formatDateTime(o.deadline) : "—"}</Td>
              <Td><StatusBadge status={o.status} publishAt={o.publish_at} /></Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </>
  );
}

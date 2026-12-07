import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, hasAnyRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { asLeaders } from "@/lib/data/public";
import { Badge } from "@/components/ui/Section";
import { PageHeader, TableWrap, Td, Th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Сумын зөвлөлүүд" };

export default async function CouncilsPage() {
  const user = await requireStaff(MODULE_ACCESS.councils, "/admin/councils");
  const supabase = await createClient();
  const { data } = await supabase.from("soums").select("id, name, council_name, content_verified, leadership, updated_at").order("sort_order");
  const rows = data ?? [];
  const all = hasAnyRole(user.roles, ["super_admin", "council_admin"]);
  return (
    <>
      <PageHeader title="Сумын зөвлөлүүд" description="Сум бүрийн зөвлөлийн нийтийн хуудасны мэдээлэл. Сумын админ зөвхөн өөрийн сумыг засна." />
      <TableWrap>
        <thead><tr><Th>Сум</Th><Th>Зөвлөл</Th><Th>Удирдлага</Th><Th>Баталгаажсан</Th><Th>Шинэчилсэн</Th></tr></thead>
        <tbody>
          {rows.map((s) => {
            const editable = all || user.soumIds.includes(s.id);
            return (
              <tr key={s.id} className="hover:bg-paper/60">
                <Td>{editable ? <Link href={`/admin/councils/${s.id}`} className="font-semibold text-ink hover:text-blue">{s.name}</Link> : <span className="font-semibold text-ink">{s.name}</span>}</Td>
                <Td>{s.council_name}</Td>
                <Td>{asLeaders(s.leadership).length}</Td>
                <Td>{s.content_verified ? <Badge tone="green">Тийм</Badge> : <Badge tone="orange">Шалгаагүй</Badge>}</Td>
                <Td>{formatDateTime(s.updated_at)}</Td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>
    </>
  );
}

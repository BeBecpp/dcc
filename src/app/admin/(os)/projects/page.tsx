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

export const metadata: Metadata = { title: "Төслүүд" };

export default async function ProjectsPage(props: PageProps<"/admin/projects">) {
  await requireStaff(MODULE_ACCESS.projects, "/admin/projects");
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("id, title, year, featured, status, publish_at, updated_at, soum:soums(name)").order("updated_at", { ascending: false }).limit(200);
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Төсөл, санаачилга" description="Зөвлөлийн хэрэгжүүлсэн бодит төслүүд." actions={<ButtonLink href="/admin/projects/new"><Plus className="size-4" aria-hidden />Шинэ төсөл</ButtonLink>} />
      {sp.deleted && <Notice tone="success" className="mb-4">Төсөл устгагдлаа.</Notice>}
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Төсөл алга.</EmptyRow>}>
        <thead><tr><Th>Нэр</Th><Th>Он</Th><Th>Сум</Th><Th>Төлөв</Th><Th>Шинэчилсэн</Th></tr></thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className="hover:bg-paper/60">
              <Td><Link href={`/admin/projects/${p.id}`} className="font-semibold text-ink hover:text-blue">{p.title}</Link>{p.featured && <Badge tone="orange" className="ml-2">Онцлох</Badge>}</Td>
              <Td>{p.year ?? "—"}</Td>
              <Td>{p.soum?.name ?? "Аймгийн хэмжээнд"}</Td>
              <Td><StatusBadge status={p.status} publishAt={p.publish_at} /></Td>
              <Td>{formatDateTime(p.updated_at)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </>
  );
}

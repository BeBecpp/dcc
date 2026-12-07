import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Section";
import { Card, EmptyRow, Notice, PageHeader, TableWrap, Td, Th } from "@/components/admin/ui";
import { getMediaOptions } from "../../_lib/server";
import { PartnerForm } from "./PartnerForm";

export const metadata: Metadata = { title: "Хамтрагчид" };

export default async function PartnersPage(props: PageProps<"/admin/partners">) {
  await requireStaff(MODULE_ACCESS.partners, "/admin/partners");
  const sp = await props.searchParams;
  const supabase = await createClient();
  const [{ data }, media] = await Promise.all([supabase.from("partners").select("id, name, url, approved, sort_order").order("sort_order"), getMediaOptions(supabase)]);
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Хамтрагч байгууллагууд" description="Батлагдсан хамтрагчид л сайтад харагдана." />
      {sp.deleted && <Notice tone="success" className="mb-4">Хамтрагч устгагдлаа.</Notice>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <TableWrap empty={rows.length ? undefined : <EmptyRow>Хамтрагч бүртгэгдээгүй байна.</EmptyRow>}>
          <thead><tr><Th>Нэр</Th><Th>Вэбсайт</Th><Th>Төлөв</Th><Th>Эрэмбэ</Th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-paper/60">
                <Td><Link href={`/admin/partners/${p.id}`} className="font-semibold text-ink hover:text-blue">{p.name}</Link></Td>
                <Td className="max-w-48 truncate text-xs">{p.url ?? "—"}</Td>
                <Td>{p.approved ? <Badge tone="green">Харагдана</Badge> : <Badge>Батлагдаагүй</Badge>}</Td>
                <Td>{p.sort_order}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        <Card title="Шинэ хамтрагч">
          <PartnerForm values={{ name: "", url: null, logo_path: null, approved: false, sort_order: 0 }} media={media} />
        </Card>
      </div>
    </>
  );
}

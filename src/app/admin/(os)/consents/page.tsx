import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, PageHeader, TableWrap, Td, Th } from "@/components/admin/ui";
import { CONSENT_SOURCE_LABELS } from "../../_lib/labels";

export const metadata: Metadata = { title: "Нийтлэх зөвшөөрөл" };

function todayUB() {
  return new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
}

export default async function ConsentsPage() {
  await requireStaff(MODULE_ACCESS.consents, "/admin/consents");
  const supabase = await createClient();
  const { data } = await supabase.from("publication_consents").select("id, title, obtained_from, obtained_at, expires_at, revoked_at").order("obtained_at", { ascending: false }).limit(300);
  const rows = data ?? [];
  const today = todayUB();
  return (
    <>
      <PageHeader
        title="Нийтлэх зөвшөөрөл"
        description="Хүүхэд харагдах зураг нийтлэхэд шаардлагатай асран хамгаалагчийн зөвшөөрлийн дотоод бүртгэл. Энэ мэдээлэл олон нийтэд харагдахгүй."
        actions={<ButtonLink href="/admin/consents/new"><Plus className="size-4" aria-hidden />Шинэ зөвшөөрөл</ButtonLink>}
      />
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Зөвшөөрлийн бүртгэл алга.</EmptyRow>}>
        <thead><tr><Th>Нэр</Th><Th>Хэнээс</Th><Th>Авсан</Th><Th>Дуусах</Th><Th>Төлөв</Th></tr></thead>
        <tbody>
          {rows.map((c) => {
            const state = c.revoked_at ? { l: "Цуцлагдсан", t: "red" as const } : c.expires_at && c.expires_at < today ? { l: "Хугацаа дууссан", t: "orange" as const } : { l: "Хүчинтэй", t: "green" as const };
            return (
              <tr key={c.id} className="hover:bg-paper/60">
                <Td><Link href={`/admin/consents/${c.id}`} className="font-semibold text-ink hover:text-blue">{c.title}</Link></Td>
                <Td>{CONSENT_SOURCE_LABELS[c.obtained_from as keyof typeof CONSENT_SOURCE_LABELS] ?? c.obtained_from}</Td>
                <Td>{c.obtained_at}</Td>
                <Td>{c.expires_at ?? "Хугацаагүй"}</Td>
                <Td><Badge tone={state.t}>{state.l}</Badge></Td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>
    </>
  );
}

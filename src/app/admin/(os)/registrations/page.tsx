import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, PageHeader, TableWrap, Td, Th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Бүртгэлүүд" };

export default async function RegistrationsOverviewPage() {
  await requireStaff(MODULE_ACCESS.registrations, "/admin/registrations");
  const supabase = await createClient();
  const { data: events } = await supabase
    .from("events")
    .select("id, title, starts_at, capacity, registration_enabled")
    .eq("registration_enabled", true)
    .order("starts_at", { ascending: false })
    .limit(100);
  const list = events ?? [];
  const counts = new Map<string, { confirmed: number; waitlisted: number }>();
  if (list.length) {
    const { data: regs } = await supabase.from("event_registrations").select("event_id, status").in("event_id", list.map((e) => e.id)).neq("status", "cancelled").limit(10000);
    for (const r of regs ?? []) {
      const c = counts.get(r.event_id) ?? { confirmed: 0, waitlisted: 0 };
      if (r.status === "confirmed") c.confirmed++;
      else if (r.status === "waitlisted") c.waitlisted++;
      counts.set(r.event_id, c);
    }
  }
  return (
    <>
      <PageHeader title="Арга хэмжээний бүртгэлүүд" description="Онлайн бүртгэлтэй арга хэмжээнүүд. Дэлгэрэнгүйг нээж CSV татаж болно." />
      <TableWrap empty={list.length ? undefined : <EmptyRow>Онлайн бүртгэлтэй арга хэмжээ алга.</EmptyRow>}>
        <thead><tr><Th>Арга хэмжээ</Th><Th>Эхлэх</Th><Th>Баталгаажсан</Th><Th>Хүлээлгэнд</Th></tr></thead>
        <tbody>
          {list.map((e) => {
            const c = counts.get(e.id) ?? { confirmed: 0, waitlisted: 0 };
            return (
              <tr key={e.id} className="hover:bg-paper/60">
                <Td><Link href={`/admin/events/${e.id}/registrations`} className="font-semibold text-ink hover:text-blue">{e.title}</Link></Td>
                <Td>{formatDateTime(e.starts_at)}</Td>
                <Td><Badge tone="green">{c.confirmed}{e.capacity ? ` / ${e.capacity}` : ""}</Badge></Td>
                <Td>{c.waitlisted}</Td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>
    </>
  );
}

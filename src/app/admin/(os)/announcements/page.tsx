import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { Card, EmptyRow, Notice, PageHeader, TableWrap, Td, Th } from "@/components/admin/ui";
import { AnnouncementForm } from "./AnnouncementForm";

export const metadata: Metadata = { title: "Зарлал" };

function liveState(a: { active: boolean; starts_at: string; ends_at: string | null }) {
  const now = Date.now();
  if (!a.active) return { label: "Идэвхгүй", tone: "neutral" as const };
  if (new Date(a.starts_at).getTime() > now) return { label: "Товлосон", tone: "blue" as const };
  if (a.ends_at && new Date(a.ends_at).getTime() <= now) return { label: "Дууссан", tone: "neutral" as const };
  return { label: "Харагдаж байна", tone: "green" as const };
}

export default async function AnnouncementsPage(props: PageProps<"/admin/announcements">) {
  await requireStaff(MODULE_ACCESS.announcements, "/admin/announcements");
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("announcements").select("id, message, level, active, starts_at, ends_at").order("starts_at", { ascending: false }).limit(100);
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Зарлал" description="Сайтын дээд хэсэгт гарах богино мэдэгдэл. Нэг дор 3 хүртэл идэвхтэй зарлал харагдана." />
      {sp.deleted && <Notice tone="success" className="mb-4">Зарлал устгагдлаа.</Notice>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <TableWrap empty={rows.length ? undefined : <EmptyRow>Зарлал алга.</EmptyRow>}>
          <thead><tr><Th>Текст</Th><Th>Төлөв</Th><Th>Хугацаа</Th></tr></thead>
          <tbody>
            {rows.map((a) => {
              const st = liveState(a);
              return (
                <tr key={a.id} className="hover:bg-paper/60">
                  <Td className="max-w-md"><Link href={`/admin/announcements/${a.id}`} className="font-semibold text-ink hover:text-blue">{a.message}</Link>{a.level === "important" && <Badge tone="red" className="ml-2">Чухал</Badge>}</Td>
                  <Td><Badge tone={st.tone}>{st.label}</Badge></Td>
                  <Td className="text-xs">{formatDateTime(a.starts_at)}{a.ends_at ? ` — ${formatDateTime(a.ends_at)}` : ""}</Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        <Card title="Шинэ зарлал">
          <AnnouncementForm values={{ message: "", link_url: null, level: "info", starts_at: null, ends_at: null, active: false }} />
        </Card>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { formatDateTime, REGISTRATION_STATUS_LABELS } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, Notice, PageHeader, StatCard, TableWrap, Td, Th } from "@/components/admin/ui";
import { isUuid } from "../../../../_lib/server";
import { loadRegistrations } from "../../registrations-data";

export const metadata: Metadata = { title: "Бүртгэлүүд" };

const TONE = { confirmed: "green", waitlisted: "orange", cancelled: "neutral" } as const;

export default async function EventRegistrationsPage(props: PageProps<"/admin/events/[id]/registrations">) {
  const { id } = await props.params;
  await requireStaff(MODULE_ACCESS.registrations, `/admin/events/${id}/registrations`);
  if (!isUuid(id)) notFound();
  const result = await loadRegistrations(id);
  if (!result) notFound();
  const { event, rows } = result;
  const count = (s: keyof typeof TONE) => rows.filter((r) => r.status === s).length;
  const namesHidden = rows.length > 0 && rows.every((r) => r.name === null);

  return (
    <>
      <PageHeader
        title={`Бүртгэл: ${event.title}`}
        description={`${formatDateTime(event.starts_at)} · Оролцогчдын мэдээллийг зөвхөн зохион байгуулалтад ашиглана. Олон нийтэд нэрсийн жагсаалт хэзээ ч бүү нийтлээрэй.`}
        back={{ href: `/admin/events/${event.id}`, label: "Арга хэмжээ" }}
        actions={
          rows.length > 0 ? (
            <a href={`/admin/events/${event.id}/registrations.csv`} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-ink-3">
              <Download className="size-4" aria-hidden />CSV татах
            </a>
          ) : null
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Баталгаажсан" value={count("confirmed")} hint={event.capacity ? `Хязгаар: ${event.capacity}` : "Хязгааргүй"} tone="green" />
        <StatCard label="Хүлээлгийн жагсаалт" value={count("waitlisted")} hint={event.waitlist_enabled ? "Идэвхтэй" : "Идэвхгүй"} tone="orange" />
        <StatCard label="Цуцалсан" value={count("cancelled")} tone="purple" />
      </div>
      {namesHidden && <Notice className="mb-4">Таны эрхээр оролцогчдын нэр харагдахгүй (зөвхөн зөвлөлийн админ, гишүүнчлэл хянагч харна).</Notice>}
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Одоогоор бүртгэл алга.</EmptyRow>}>
        <thead><tr><Th>#</Th><Th>Нэр</Th><Th>Төлөв</Th><Th>Бүртгүүлсэн</Th><Th>Цуцалсан</Th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <Td className="w-12 text-ink-3">{i + 1}</Td>
              <Td className="font-medium text-ink">{r.name ?? "—"}</Td>
              <Td><Badge tone={TONE[r.status]}>{REGISTRATION_STATUS_LABELS[r.status]}</Badge></Td>
              <Td>{formatDateTime(r.created_at)}</Td>
              <Td>{r.cancelled_at ? formatDateTime(r.cancelled_at) : "—"}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </>
  );
}

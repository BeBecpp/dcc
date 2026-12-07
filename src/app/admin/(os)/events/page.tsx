import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, canAccessModule } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, FilterBar, FilterSelect, Notice, PageHeader, Pagination, StatusBadge, TableWrap, Td, Th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Арга хэмжээ" };
const PAGE = 25;

export default async function EventsListPage(props: PageProps<"/admin/events">) {
  const user = await requireStaff(MODULE_ACCESS.events, "/admin/events");
  const sp = await props.searchParams;
  const when = sp.when === "past" || sp.when === "all" ? sp.when : "upcoming";
  const page = Math.max(1, Number(sp.page) || 1);
  const now = new Date().toISOString();

  const supabase = await createClient();
  let query = supabase
    .from("events")
    .select("id, title, slug, status, publish_at, starts_at, location_name, registration_enabled, capacity, soum:soums(name)", { count: "exact" })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (when === "upcoming") query = query.gte("starts_at", now).order("starts_at", { ascending: true });
  else if (when === "past") query = query.lt("starts_at", now).order("starts_at", { ascending: false });
  else query = query.order("starts_at", { ascending: false });
  const { data, count } = await query;
  const rows = data ?? [];
  const showRegs = canAccessModule(user.roles, "registrations");

  return (
    <>
      <PageHeader
        title="Арга хэмжээ"
        description="Арга хэмжээ үүсгэх, бүртгэл тохируулах. Цаг бүр Улаанбаатарын цагаар."
        actions={<ButtonLink href="/admin/events/new"><Plus className="size-4" aria-hidden />Шинэ арга хэмжээ</ButtonLink>}
      />
      {sp.deleted && <Notice tone="success" className="mb-4">Арга хэмжээ устгагдлаа.</Notice>}
      <FilterBar action="/admin/events">
        <FilterSelect name="when" label="Хугацаа" value={when} options={[{ value: "upcoming", label: "Удахгүй болох" }, { value: "past", label: "Болж өнгөрсөн" }, { value: "all", label: "Бүгд" }]} />
      </FilterBar>
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Арга хэмжээ олдсонгүй.</EmptyRow>}>
        <thead>
          <tr><Th>Нэр</Th><Th>Эхлэх</Th><Th>Төлөв</Th><Th>Сум / байршил</Th><Th>Бүртгэл</Th></tr>
        </thead>
        <tbody>
          {rows.map((ev) => (
            <tr key={ev.id} className="hover:bg-paper/60">
              <Td className="max-w-md"><Link href={`/admin/events/${ev.id}`} className="font-semibold text-ink hover:text-blue">{ev.title}</Link></Td>
              <Td>{formatDateTime(ev.starts_at)}</Td>
              <Td><StatusBadge status={ev.status} publishAt={ev.publish_at} /></Td>
              <Td>{ev.soum?.name ?? "Аймгийн хэмжээнд"}<p className="text-xs text-ink-3">{ev.location_name ?? ""}</p></Td>
              <Td>
                {ev.registration_enabled ? <Badge tone="green">Нээлттэй{ev.capacity ? ` · ${ev.capacity}` : ""}</Badge> : <Badge>Хаалттай</Badge>}
                {showRegs && <Link href={`/admin/events/${ev.id}/registrations`} className="ml-2 text-xs font-semibold text-blue hover:underline">Бүртгэлүүд</Link>}
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pagination page={page} pageSize={PAGE} total={count ?? 0} hrefFor={(p) => `/admin/events?when=${when}&page=${p}`} />
    </>
  );
}

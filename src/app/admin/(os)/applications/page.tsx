import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { AGE_BAND_LABELS, APPLICATION_STATUS_LABELS, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, FilterBar, FilterSelect, PageHeader, Pagination, TableWrap, Td, Th } from "@/components/admin/ui";
import { getSoumOptions, isUuid } from "../../_lib/server";
import { APPLICATION_TONE as APP_TONE } from "../../_lib/labels";
import type { Enums } from "@/types/database";

export const metadata: Metadata = { title: "Гишүүнчлэлийн өргөдөл" };
const PAGE = 30;
const ALL = ["submitted", "under_review", "info_requested", "approved", "declined", "withdrawn"] as const;
const OPEN: Enums<"application_status">[] = ["submitted", "under_review", "info_requested"];

export default async function ApplicationsPage(props: PageProps<"/admin/applications">) {
  await requireStaff(MODULE_ACCESS.applications, "/admin/applications");
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" ? sp.status : "open";
  const soum = typeof sp.soum === "string" && isUuid(sp.soum) ? sp.soum : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const supabase = await createClient();
  const soums = await getSoumOptions(supabase);
  let query = supabase
    .from("membership_applications")
    .select("id, display_name, age_band, status, created_at, guardian_consent, soum:soums(name)", { count: "exact" })
    .order("created_at", { ascending: status === "open" })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (status === "open") query = query.in("status", OPEN);
  else {
    const s = ALL.find((x) => x === status);
    if (s) query = query.eq("status", s);
  }
  if (soum) query = query.eq("soum_id", soum);
  const { data, count } = await query;
  const rows = data ?? [];

  return (
    <>
      <PageHeader title="Гишүүнчлэлийн өргөдөл" description="Хүлээгдэж буй өргөдлүүд хамгийн эртнийхээсээ эхэлж эрэмбэлэгдэнэ. Хүүхдийн мэдээллийг зөвхөн хянах зорилгоор ашиглана." />
      <FilterBar action="/admin/applications">
        <FilterSelect name="status" label="Төлөв" value={status} options={[{ value: "open", label: "Хүлээгдэж буй (бүгд)" }, ...ALL.map((s) => ({ value: s, label: APPLICATION_STATUS_LABELS[s] })), { value: "all", label: "Бүгд" }]} />
        <FilterSelect name="soum" label="Сум" value={soum} options={[{ value: "", label: "Бүх сум" }, ...soums.map((s) => ({ value: s.id, label: s.name }))]} />
      </FilterBar>
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Энэ шүүлтүүрт тохирох өргөдөл алга.</EmptyRow>}>
        <thead><tr><Th>Нэр</Th><Th>Сум</Th><Th>Нас</Th><Th>Төлөв</Th><Th>Илгээсэн</Th></tr></thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id} className="hover:bg-paper/60">
              <Td><Link href={`/admin/applications/${a.id}`} className="font-semibold text-ink hover:text-blue">{a.display_name}</Link></Td>
              <Td>{a.soum?.name ?? "—"}</Td>
              <Td>{AGE_BAND_LABELS[a.age_band]}{!a.guardian_consent && a.age_band !== "16_18" && <Badge tone="red" className="ml-1">Зөвшөөрөлгүй</Badge>}</Td>
              <Td><Badge tone={APP_TONE[a.status]}>{APPLICATION_STATUS_LABELS[a.status]}</Badge></Td>
              <Td>{formatDateTime(a.created_at)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pagination page={page} pageSize={PAGE} total={count ?? 0} hrefFor={(p) => `/admin/applications?${new URLSearchParams({ status, ...(soum ? { soum } : {}), page: String(p) })}`} />
    </>
  );
}

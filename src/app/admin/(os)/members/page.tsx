import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, hasAnyRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { ActionButton } from "@/components/admin/ActionButton";
import { EmptyRow, FilterBar, FilterSelect, Notice, PageHeader, Pagination, TableWrap, Td, Th } from "@/components/admin/ui";
import { getDisplayNames, getSoumOptions, isUuid } from "../../_lib/server";
import { setMembershipActive } from "./actions";

export const metadata: Metadata = { title: "Гишүүд" };
const PAGE = 50;

export default async function MembersPage(props: PageProps<"/admin/members">) {
  const user = await requireStaff(MODULE_ACCESS.members, "/admin/members");
  const sp = await props.searchParams;
  const soum = sp.soum === "aimag" ? "aimag" : typeof sp.soum === "string" && isUuid(sp.soum) ? sp.soum : "";
  const active = sp.active === "0" ? "0" : sp.active === "all" ? "all" : "1";
  const page = Math.max(1, Number(sp.page) || 1);

  const supabase = await createClient();
  const soums = await getSoumOptions(supabase);
  let query = supabase
    .from("memberships")
    .select("id, user_id, soum_id, application_id, active, since, ended_at, term, soum:soums(name)", { count: "exact" })
    .order("since", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (soum === "aimag") query = query.is("soum_id", null);
  else if (soum) query = query.eq("soum_id", soum);
  if (active !== "all") query = query.eq("active", active === "1");
  const { data, count } = await query;
  const rows = data ?? [];

  const names = await getDisplayNames(rows.map((r) => r.user_id), supabase);
  // Fallback for roles that cannot read profiles: the name given in the approved application.
  const appIds = rows.filter((r) => !names.has(r.user_id) && r.application_id).map((r) => r.application_id!) ;
  const appNames = new Map<string, string>();
  if (appIds.length) {
    const { data: apps } = await supabase.from("membership_applications").select("id, display_name").in("id", appIds);
    for (const a of apps ?? []) appNames.set(a.id, a.display_name);
  }
  const canEdit = hasAnyRole(user.roles, ["super_admin", "council_admin"]);

  return (
    <>
      <PageHeader title="Гишүүд" description="Зөвлөлийн гишүүнчлэлийн дотоод бүртгэл. Энэ жагсаалт олон нийтэд хэзээ ч нийтлэгдэхгүй." />
      <Notice className="mb-5">Гишүүдийн нэрсийн жагсаалтыг сайтад эсвэл сошиал сүлжээнд бүү нийтлээрэй. Зөвхөн зохион байгуулалтын зорилгоор ашиглана.</Notice>
      <FilterBar action="/admin/members">
        <FilterSelect name="soum" label="Зөвлөл" value={soum} options={[{ value: "", label: "Бүгд" }, { value: "aimag", label: "Аймгийн зөвлөл" }, ...soums.map((s) => ({ value: s.id, label: s.name }))]} />
        <FilterSelect name="active" label="Төлөв" value={active} options={[{ value: "1", label: "Идэвхтэй" }, { value: "0", label: "Идэвхгүй" }, { value: "all", label: "Бүгд" }]} />
      </FilterBar>
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Гишүүн олдсонгүй.</EmptyRow>}>
        <thead><tr><Th>Нэр</Th><Th>Зөвлөл</Th><Th>Бүрэн эрхийн хугацаа</Th><Th>Хэзээнээс</Th><Th>Төлөв</Th>{canEdit && <Th className="text-right">Үйлдэл</Th>}</tr></thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id}>
              <Td className="font-medium text-ink">{names.get(m.user_id) ?? (m.application_id ? appNames.get(m.application_id) : null) ?? "Нэр харагдахгүй"}</Td>
              <Td>{m.soum_id ? (m.soum?.name ?? "—") : "Аймгийн зөвлөл"}</Td>
              <Td>{m.term ?? "—"}</Td>
              <Td>{formatDate(m.since)}{m.ended_at && <p className="text-xs text-ink-3">Дууссан: {formatDate(m.ended_at)}</p>}</Td>
              <Td>{m.active ? <Badge tone="green">Идэвхтэй</Badge> : <Badge>Идэвхгүй</Badge>}</Td>
              {canEdit && (
                <Td className="text-right">
                  <ActionButton
                    action={setMembershipActive.bind(null, m.id, !m.active)}
                    confirm={m.active ? "Энэ гишүүнчлэлийг идэвхгүй болгох уу?" : undefined}
                    variant={m.active ? "ghost" : "secondary"}
                  >
                    {m.active ? "Идэвхгүй болгох" : "Идэвхжүүлэх"}
                  </ActionButton>
                </Td>
              )}
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pagination page={page} pageSize={PAGE} total={count ?? 0} hrefFor={(p) => `/admin/members?${new URLSearchParams({ ...(soum ? { soum } : {}), active, page: String(p) })}`} />
    </>
  );
}

import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, FilterBar, FilterSelect, PageHeader, Pagination, TableWrap, Td, Th } from "@/components/admin/ui";
import { getDisplayNames } from "../../_lib/server";
import { AUDIT_ACTION_LABELS, AUDIT_ENTITY_LABELS } from "../../_lib/labels";

export const metadata: Metadata = { title: "Аудитын бүртгэл" };
const PAGE = 50;
const TONE: Record<string, "green" | "blue" | "red" | "orange"> = { insert: "green", update: "blue", delete: "red", password_reset: "orange" };

/** Only changed field NAMES are ever stored/shown — never values. */
function fieldNames(metadata: unknown): string[] {
  if (!metadata || typeof metadata !== "object") return [];
  const f = (metadata as { fields?: unknown }).fields;
  return Array.isArray(f) ? f.filter((x): x is string => typeof x === "string").slice(0, 20) : [];
}

export default async function AuditPage(props: PageProps<"/admin/audit">) {
  await requireStaff(MODULE_ACCESS.audit, "/admin/audit");
  const sp = await props.searchParams;
  const entity = typeof sp.entity === "string" && sp.entity in AUDIT_ENTITY_LABELS ? sp.entity : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const supabase = await createClient();
  let query = supabase
    .from("audit_logs")
    .select("id, actor_id, action, entity_type, entity_id, metadata, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (entity) query = query.eq("entity_type", entity);
  const { data, count } = await query;
  const rows = data ?? [];
  const actors = await getDisplayNames(rows.map((r) => r.actor_id), supabase);

  return (
    <>
      <PageHeader title="Аудитын бүртгэл" description="Хэн, хэзээ, юуг өөрчилсөн тухай бүртгэл. Агуулгын утгыг хадгалахгүй, зөвхөн өөрчлөгдсөн талбарын нэрийг харуулна." />
      <FilterBar action="/admin/audit">
        <FilterSelect name="entity" label="Төрөл" value={entity} options={[{ value: "", label: "Бүгд" }, ...Object.entries(AUDIT_ENTITY_LABELS).map(([k, l]) => ({ value: k, label: l }))]} />
      </FilterBar>
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Бүртгэл алга.</EmptyRow>}>
        <thead><tr><Th>Хугацаа</Th><Th>Хэн</Th><Th>Үйлдэл</Th><Th>Төрөл</Th><Th>Өөрчлөгдсөн талбар</Th></tr></thead>
        <tbody>
          {rows.map((r) => {
            const fields = fieldNames(r.metadata);
            return (
              <tr key={r.id}>
                <Td className="whitespace-nowrap" ><span title={formatDate(r.created_at)}>{formatDateTime(r.created_at)}</span></Td>
                <Td>{r.actor_id ? (actors.get(r.actor_id) ?? "Хэрэглэгч") : "Систем"}</Td>
                <Td><Badge tone={TONE[r.action] ?? "neutral"}>{AUDIT_ACTION_LABELS[r.action] ?? r.action}</Badge></Td>
                <Td>{AUDIT_ENTITY_LABELS[r.entity_type] ?? r.entity_type}<p className="font-mono text-[11px] text-ink-3">{r.entity_id ? `${r.entity_id.slice(0, 8)}…` : ""}</p></Td>
                <Td>{fields.length ? <span className="flex flex-wrap gap-1">{fields.map((f) => <code key={f} className="rounded bg-paper-2 px-1.5 py-0.5 text-[11px] text-ink-2">{f}</code>)}</span> : "—"}</Td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>
      <Pagination page={page} pageSize={PAGE} total={count ?? 0} hrefFor={(p) => `/admin/audit?${new URLSearchParams({ ...(entity ? { entity } : {}), page: String(p) })}`} />
    </>
  );
}

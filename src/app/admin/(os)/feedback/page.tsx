import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { FEEDBACK_CATEGORIES, FEEDBACK_STATUS_LABELS, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, FilterBar, FilterSelect, PageHeader, Pagination, TableWrap, Td, Th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Санал хүсэлт" };
const PAGE = 30;
const ALL = ["received", "in_review", "responded", "closed"] as const;
const TONE = { received: "blue", in_review: "orange", responded: "green", closed: "neutral" } as const;

export default async function FeedbackPage(props: PageProps<"/admin/feedback">) {
  await requireStaff(MODULE_ACCESS.feedback, "/admin/feedback");
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" ? sp.status : "open";
  const page = Math.max(1, Number(sp.page) || 1);
  const supabase = await createClient();
  let query = supabase
    .from("feedback")
    .select("id, category, message, status, created_at, soum:soums(name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (status === "open") query = query.in("status", ["received", "in_review"]);
  else {
    const s = ALL.find((x) => x === status);
    if (s) query = query.eq("status", s);
  }
  const { data, count } = await query;
  const rows = data ?? [];
  return (
    <>
      <PageHeader title="Санал хүсэлт" description="Олон нийтээс ирсэн санал, хүсэлт. Хүүхдийн аюулгүй байдлын асуудал илэрвэл яаралтай 108/102 руу шилжүүлж, хамгааллын журмын дагуу ажиллана." />
      <FilterBar action="/admin/feedback">
        <FilterSelect name="status" label="Төлөв" value={status} options={[{ value: "open", label: "Нээлттэй (шинэ + хянаж буй)" }, ...ALL.map((s) => ({ value: s, label: FEEDBACK_STATUS_LABELS[s] })), { value: "all", label: "Бүгд" }]} />
      </FilterBar>
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Санал хүсэлт алга.</EmptyRow>}>
        <thead><tr><Th>Агуулга</Th><Th>Ангилал</Th><Th>Сум</Th><Th>Төлөв</Th><Th>Ирсэн</Th></tr></thead>
        <tbody>
          {rows.map((f) => (
            <tr key={f.id} className="hover:bg-paper/60">
              <Td className="max-w-md"><Link href={`/admin/feedback/${f.id}`} className="line-clamp-2 font-medium text-ink hover:text-blue">{f.message}</Link></Td>
              <Td>{FEEDBACK_CATEGORIES[f.category as keyof typeof FEEDBACK_CATEGORIES] ?? f.category}</Td>
              <Td>{f.soum?.name ?? "—"}</Td>
              <Td><Badge tone={TONE[f.status]}>{FEEDBACK_STATUS_LABELS[f.status]}</Badge></Td>
              <Td>{formatDateTime(f.created_at)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pagination page={page} pageSize={PAGE} total={count ?? 0} hrefFor={(p) => `/admin/feedback?status=${status}&page=${p}`} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, STATUS_LABELS } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Section";
import { EmptyRow, FilterBar, FilterSelect, Notice, PageHeader, Pagination, StatusBadge, TableWrap, Td, Th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Мэдээ" };
const PAGE = 25;
const STATUSES = ["draft", "in_review", "scheduled", "published", "archived"] as const;

export default async function NewsListPage(props: PageProps<"/admin/news">) {
  await requireStaff(MODULE_ACCESS.news, "/admin/news");
  const sp = await props.searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const supabase = await createClient();
  let query = supabase
    .from("news_posts")
    .select("id, title, slug, status, publish_at, updated_at, featured, soum:soums(name), category:news_categories(name)", { count: "exact" })
    .order("updated_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (status) query = query.eq("status", status);
  if (q.length >= 2) query = query.ilike("title", `%${q.replace(/[%_\\]/g, " ")}%`);
  const { data, count } = await query;
  const rows = data ?? [];

  const qs = (p: number) => `/admin/news?${new URLSearchParams({ ...(status ? { status } : {}), ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <>
      <PageHeader
        title="Мэдээ"
        description="Ноорог бэлтгэх, хянуулах, нийтлэх. Редактор ноорог бэлтгэж, админ нийтэлнэ."
        actions={<ButtonLink href="/admin/news/new"><Plus className="size-4" aria-hidden />Шинэ мэдээ</ButtonLink>}
      />
      {sp.deleted && <Notice tone="success" className="mb-4">Мэдээ устгагдлаа.</Notice>}
      <FilterBar action="/admin/news">
        <label className="flex min-w-56 flex-1 flex-col gap-1 text-xs font-semibold text-ink-3">
          Гарчгаар хайх
          <input name="q" defaultValue={q} className="field-input h-11 py-2 text-sm" placeholder="Түлхүүр үг…" />
        </label>
        <FilterSelect name="status" label="Төлөв" value={status} options={[{ value: "", label: "Бүгд" }, ...STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))]} />
      </FilterBar>
      <TableWrap empty={rows.length ? undefined : <EmptyRow>Мэдээ олдсонгүй. «Шинэ мэдээ» товчоор эхний мэдээгээ бичээрэй.</EmptyRow>}>
        <thead>
          <tr><Th>Гарчиг</Th><Th>Төлөв</Th><Th>Ангилал / сум</Th><Th>Нийтлэх</Th><Th>Шинэчилсэн</Th></tr>
        </thead>
        <tbody>
          {rows.map((n) => (
            <tr key={n.id} className="hover:bg-paper/60">
              <Td className="max-w-md">
                <Link href={`/admin/news/${n.id}`} className="font-semibold text-ink hover:text-blue">{n.title}</Link>
                {n.featured && <Badge tone="orange" className="ml-2">Онцлох</Badge>}
                <p className="mt-0.5 text-xs text-ink-3">/news/{n.slug}</p>
              </Td>
              <Td><StatusBadge status={n.status} publishAt={n.publish_at} /></Td>
              <Td>{n.category?.name ?? "—"}<p className="text-xs text-ink-3">{n.soum?.name ?? "Аймгийн хэмжээнд"}</p></Td>
              <Td>{n.publish_at ? formatDateTime(n.publish_at) : "—"}</Td>
              <Td>{formatDateTime(n.updated_at)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pagination page={page} pageSize={PAGE} total={count ?? 0} hrefFor={qs} />
    </>
  );
}

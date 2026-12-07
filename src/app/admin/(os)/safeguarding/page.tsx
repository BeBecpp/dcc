import type { Metadata } from "next";
import { Lock, Phone } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { EMERGENCY } from "@/lib/site";
import { Badge } from "@/components/ui/Section";
import { Card, Notice, PageHeader, TableWrap, Td, Th } from "@/components/admin/ui";
import { CONCERN_STATUS_LABELS, CONCERN_TYPE_LABELS } from "../../_lib/labels";

export const metadata: Metadata = { title: "Хүүхэд хамгаалал" };
const REPORTER: Record<string, string> = { self: "Өөрөө", friend: "Найз", adult: "Насанд хүрэгч", anonymous: "Нэрээ нууцалсан" };

export default async function SafeguardingPage() {
  await requireStaff(MODULE_ACCESS.safeguarding, "/admin/safeguarding");
  const supabase = await createClient();
  const [{ data: flag }, { data: concerns }] = await Promise.all([
    supabase.from("feature_flags").select("enabled, locked, description").eq("key", "safeguarding_reporting").maybeSingle(),
    // RLS: only safeguarding officers (aal2) or explicit grants can read these rows.
    supabase.from("restricted_concerns").select("id, concern_type, reporter_role, status, created_at").order("created_at", { ascending: false }).limit(100),
  ]);
  const enabled = flag?.enabled === true;
  const locked = flag?.locked !== false;
  const list = concerns ?? [];

  return (
    <>
      <PageHeader title="Хүүхэд хамгаалал" description="Зөвхөн хүүхэд хамгааллын ажилтанд харагдах хязгаарлагдмал хэсэг." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-red/10 text-red-ink"><Lock className="size-6" aria-hidden /></span>
            <div>
              <h2 className="font-display text-lg font-semibold">Мэдээллийн суваг {enabled ? "идэвхтэй" : "түгжээтэй"}</h2>
              <p className="mt-2 text-sm text-ink-2">
                Сайтаар дамжуулан хүүхэд хамгааллын асуудал мэдээлэх суваг одоогоор {enabled ? "нээлттэй" : "хаалттай"} байна
                {locked ? " бөгөөд ТҮГЖЭЭТЭЙ" : ""}. Насанд хүрэгчдийн хамгааллын баг батлагдаж, хариу өгөх журам, хугацаа тогтоогдох хүртэл
                энэ сувгийг нээхгүй.
              </p>
              <p className="mt-2 text-sm text-ink-2">
                Түгжээг удирдлагын хэсгээс тайлах боломжгүй — зөвхөн хянагдсан өгөгдлийн сангийн шилжилтээр (migration) өөрчилнө.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={enabled ? "green" : "red"}>{enabled ? "Асаалттай" : "Унтраалттай"}</Badge>
                {locked && <Badge tone="purple">Түгжээтэй</Badge>}
              </div>
            </div>
          </div>
        </Card>
        <Card title="Яаралтай үед">
          <p className="text-sm text-ink-2">Хүүхдийн амь нас, аюулгүй байдалд шууд аюул байвал хүлээлгүйгээр мэргэжлийн байгууллагад хандана:</p>
          <ul className="mt-4 space-y-3">
            {[EMERGENCY.child, EMERGENCY.police].map((e) => (
              <li key={e.number} className="flex items-center gap-3 rounded-2xl bg-paper-2 p-3">
                <span className="grid size-10 place-items-center rounded-xl bg-red-ink text-white"><Phone className="size-5" aria-hidden /></span>
                <div>
                  <p className="font-display text-xl font-bold text-red-ink">{e.number}</p>
                  <p className="text-sm text-ink-2">{e.label} — {e.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {list.length > 0 ? (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-lg font-semibold">Хязгаарлагдмал мэдээллүүд</h2>
          <Notice tone="warn" className="mb-4">Эдгээр мэдээллийг хэнтэй ч хуваалцахгүй, дэлгэцийн зураг авахгүй. Шаардлагатай бол зөвхөн эрх бүхий байгууллагад албан ёсоор шилжүүлнэ.</Notice>
          <TableWrap>
            <thead><tr><Th>Төрөл</Th><Th>Мэдээлэгч</Th><Th>Төлөв</Th><Th>Ирсэн</Th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <Td>{CONCERN_TYPE_LABELS[c.concern_type] ?? c.concern_type}</Td>
                  <Td>{c.reporter_role ? (REPORTER[c.reporter_role] ?? c.reporter_role) : "—"}</Td>
                  <Td><Badge tone={c.status === "new" ? "red" : c.status === "closed" ? "neutral" : "orange"}>{CONCERN_STATUS_LABELS[c.status]}</Badge></Td>
                  <Td>{formatDateTime(c.created_at)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </section>
      ) : (
        <p className="mt-8 text-sm text-ink-3">Хязгаарлагдмал мэдээлэл бүртгэгдээгүй байна.</p>
      )}
    </>
  );
}

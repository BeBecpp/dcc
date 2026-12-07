import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { FEEDBACK_CATEGORIES, formatDateTime } from "@/lib/format";
import { Card, KeyValue, Notice, PageHeader } from "@/components/admin/ui";
import { getDisplayNames, isUuid } from "../../../_lib/server";
import { CONTACT_METHOD_LABELS } from "../../../_lib/labels";
import { FeedbackForm } from "../FeedbackForm";

export const metadata: Metadata = { title: "Санал хүсэлт" };

export default async function FeedbackDetailPage(props: PageProps<"/admin/feedback/[id]">) {
  const { id } = await props.params;
  await requireStaff(MODULE_ACCESS.feedback, `/admin/feedback/${id}`);
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const { data: f } = await supabase
    .from("feedback")
    .select("id, category, message, contact_method, contact_value, status, public_response, internal_note, handled_by, created_at, updated_at, soum:soums(name)")
    .eq("id", id)
    .maybeSingle();
  if (!f) notFound();
  const names = await getDisplayNames([f.handled_by], supabase);
  return (
    <>
      <PageHeader title="Санал хүсэлт" description={`Ирсэн: ${formatDateTime(f.created_at)}`} back={{ href: "/admin/feedback", label: "Санал хүсэлт" }} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <Card title="Мессеж">
            <p className="rounded-2xl bg-paper-2 p-4 whitespace-pre-wrap text-ink">{f.message}</p>
            <div className="mt-5">
              <KeyValue
                items={[
                  { label: "Ангилал", value: FEEDBACK_CATEGORIES[f.category as keyof typeof FEEDBACK_CATEGORIES] ?? f.category },
                  { label: "Сум", value: f.soum?.name ?? "Заагаагүй" },
                  { label: "Холбоо барих", value: f.contact_method ? `${CONTACT_METHOD_LABELS[f.contact_method] ?? f.contact_method}: ${f.contact_value ?? ""}` : "Нэрээ нууцалсан" },
                  { label: "Хариуцсан", value: f.handled_by ? (names.get(f.handled_by) ?? "Ажилтан") : "—" },
                ]}
              />
            </div>
          </Card>
          <Notice tone="warn">Холбоо барих мэдээллийг зөвхөн энэ хүсэлтэд хариулахад ашиглана. Гуравдагч этгээдэд бүү дамжуулаарай.</Notice>
        </div>
        <aside>
          <Card title="Боловсруулах">
            <FeedbackForm id={f.id} status={f.status} internalNote={f.internal_note} publicResponse={f.public_response} />
          </Card>
        </aside>
      </div>
    </>
  );
}

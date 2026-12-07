import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, hasAnyRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { AGE_BAND_LABELS, APPLICATION_STATUS_LABELS, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { Card, KeyValue, Notice, PageHeader } from "@/components/admin/ui";
import { getDisplayNames, isUuid } from "../../../_lib/server";
import { APPLICATION_TONE as APP_TONE, CONTACT_METHOD_LABELS } from "../../../_lib/labels";
import { NoteForm, TransitionForm } from "../ReviewForms";

export const metadata: Metadata = { title: "Өргөдөл" };

export default async function ApplicationDetailPage(props: PageProps<"/admin/applications/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.applications, `/admin/applications/${id}`);
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const { data: app } = await supabase
    .from("membership_applications")
    .select("id, display_name, age_band, school, interests, motivation, contact_method, contact_value, guardian_consent, consent_version, status, applicant_message, reviewer_id, decided_at, created_at, updated_at, soum:soums(name)")
    .eq("id", id)
    .maybeSingle();
  if (!app) notFound();
  const reviewer = hasAnyRole(user.roles, ["super_admin", "council_admin", "membership_reviewer"]);
  const { data: notes } = reviewer
    ? await supabase.from("membership_review_notes").select("id, note, author_id, created_at").eq("application_id", id).order("created_at", { ascending: false })
    : { data: [] as { id: number; note: string; author_id: string | null; created_at: string }[] };
  const names = await getDisplayNames([app.reviewer_id, ...(notes ?? []).map((n) => n.author_id)], supabase);
  const needsConsent = app.age_band !== "16_18";

  return (
    <>
      <PageHeader
        title={app.display_name}
        description={`${app.soum?.name ?? ""} · Илгээсэн: ${formatDateTime(app.created_at)}`}
        back={{ href: "/admin/applications", label: "Өргөдлүүд" }}
        actions={<Badge tone={APP_TONE[app.status]} className="px-3 py-1.5 text-sm">{APPLICATION_STATUS_LABELS[app.status]}</Badge>}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <Card title="Өргөдлийн хариултууд">
            <KeyValue
              items={[
                { label: "Нэр", value: app.display_name },
                { label: "Насны бүлэг", value: AGE_BAND_LABELS[app.age_band] },
                { label: "Сум", value: app.soum?.name },
                { label: "Сургууль", value: app.school },
                { label: "Холбоо барих", value: `${CONTACT_METHOD_LABELS[app.contact_method] ?? app.contact_method}${app.contact_value ? `: ${app.contact_value}` : ""}` },
                { label: "Сонирхол", value: app.interests.length ? <span className="flex flex-wrap gap-1">{app.interests.map((i) => <Badge key={i} tone="blue">{i}</Badge>)}</span> : "—" },
              ]}
            />
            <div className="mt-6">
              <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Яагаад нэгдэх хүсэлтэй вэ</p>
              <p className="mt-2 rounded-2xl bg-paper-2 p-4 whitespace-pre-wrap text-ink">{app.motivation}</p>
            </div>
          </Card>
          <Card title="Асран хамгаалагчийн зөвшөөрөл">
            {app.guardian_consent ? (
              <Notice tone="success">Асран хамгаалагчийн зөвшөөрлийг баталгаажуулсан (хувилбар: {app.consent_version}).</Notice>
            ) : needsConsent ? (
              <Notice tone="danger">Асран хамгаалагчийн зөвшөөрөл байхгүй. 16-аас доош насны хүүхдийн өргөдлийг зөвшөөрөлгүйгээр батлахгүй.</Notice>
            ) : (
              <Notice>16–18 насны оролцогч — асран хамгаалагчийн зөвшөөрөл заавал биш (хувилбар: {app.consent_version}).</Notice>
            )}
          </Card>
          {app.applicant_message && (
            <Card title="Өргөдөл гаргагчид илгээсэн зурвас">
              <p className="whitespace-pre-wrap text-ink-2">{app.applicant_message}</p>
            </Card>
          )}
        </div>
        <aside className="space-y-6">
          {reviewer ? (
            <>
              <Card title="Шийдвэр" description="Зөвшөөрөхөд гишүүнчлэл автоматаар үүсч, өргөдөл гаргагчид мэдэгдэл очно.">
                <TransitionForm id={app.id} status={app.status} applicantMessage={app.applicant_message} />
                {(app.reviewer_id || app.decided_at) && (
                  <p className="mt-4 text-xs text-ink-3">
                    Сүүлд хянасан: {names.get(app.reviewer_id ?? "") ?? "Ажилтан"}{app.decided_at ? ` · Шийдвэрлэсэн: ${formatDateTime(app.decided_at)}` : ""}
                  </p>
                )}
              </Card>
              <Card title="Дотоод тэмдэглэл">
                <NoteForm id={app.id} />
                <ol className="mt-5 space-y-3">
                  {(notes ?? []).map((n) => (
                    <li key={n.id} className="rounded-2xl bg-paper-2 p-3 text-sm">
                      <p className="whitespace-pre-wrap text-ink">{n.note}</p>
                      <p className="mt-1 text-xs text-ink-3">{names.get(n.author_id ?? "") ?? "Ажилтан"} · {formatDateTime(n.created_at)}</p>
                    </li>
                  ))}
                </ol>
              </Card>
            </>
          ) : (
            <Notice>Та өргөдлийг харах эрхтэй. Шийдвэр гаргах, тэмдэглэл бичих эрх зөвлөлийн админ болон гишүүнчлэл хянагчид байна.</Notice>
          )}
        </aside>
      </div>
    </>
  );
}

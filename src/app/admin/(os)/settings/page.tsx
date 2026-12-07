import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { asStats } from "@/lib/data/public";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { ActionButton } from "@/components/admin/ActionButton";
import { Card, PageHeader } from "@/components/admin/ui";
import { AimagStatsForm, OrgSettingsForm } from "./SettingsForms";
import { setFeatureFlag } from "./actions";

export const metadata: Metadata = { title: "Тохиргоо" };

const FLAG_LABELS: Record<string, string> = {
  ai_assistant: "AI туслах",
  feedback_form: "Санал хүсэлтийн маягт",
  membership_applications: "Гишүүнчлэлийн өргөдөл",
  event_registration: "Арга хэмжээний онлайн бүртгэл",
  safeguarding_reporting: "Хүүхэд хамгааллын мэдээллийн суваг",
  maintenance_mode: "Засварын горим",
};

const str = (v: unknown) => (typeof v === "string" ? v : "");

export default async function SettingsPage() {
  await requireStaff(MODULE_ACCESS.settings, "/admin/settings");
  const supabase = await createClient();
  const [{ data: settings }, { data: flags }] = await Promise.all([
    supabase.from("site_settings").select("key, value"),
    supabase.from("feature_flags").select("key, enabled, locked, description, updated_at").order("key"),
  ]);
  const s = Object.fromEntries((settings ?? []).map((r) => [r.key, r.value]));
  const stats = asStats(s["aimag.stats"]).map((x) => ({ label: x.label, value: x.value, source: x.source ?? "" }));

  return (
    <>
      <PageHeader title="Тохиргоо" description="Сайтын ерөнхий мэдээлэл болон функцийн асаах/унтраах тохиргоо." />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Card title="Байгууллагын холбоо барих">
            <OrgSettingsForm values={{ contact_email: str(s["org.contact_email"]), contact_phone: str(s["org.contact_phone"]), facebook_url: str(s["org.facebook_url"]), address: str(s["org.address"]) }} />
          </Card>
          <Card title="Аймгийн статистик">
            <AimagStatsForm initial={stats} />
          </Card>
        </div>
        <Card title="Функцүүд" description="Түгжээтэй тохиргоог зөвхөн хянагдсан өгөгдлийн сангийн шилжилтээр өөрчилнө.">
          <ul className="divide-y divide-line">
            {(flags ?? []).map((f) => (
              <li key={f.key} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                    {FLAG_LABELS[f.key] ?? f.key}
                    <Badge tone={f.enabled ? "green" : "neutral"}>{f.enabled ? "Асаалттай" : "Унтраалттай"}</Badge>
                    {f.locked && <Badge tone="purple"><Lock className="size-3" aria-hidden />Түгжээтэй</Badge>}
                  </p>
                  <p className="mt-1 text-sm text-ink-2">{f.description}</p>
                  <p className="mt-1 text-xs text-ink-3">Шинэчилсэн: {formatDateTime(f.updated_at)}</p>
                </div>
                <ActionButton
                  action={setFeatureFlag.bind(null, f.key, !f.enabled)}
                  disabled={f.locked}
                  variant={f.enabled ? "secondary" : "primary"}
                  confirm={f.key === "maintenance_mode" && !f.enabled ? "Олон нийтийн сайтыг засварын горимд шилжүүлэх үү?" : undefined}
                  title={f.locked ? "Түгжээтэй" : undefined}
                >
                  {f.enabled ? "Унтраах" : "Асаах"}
                </ActionButton>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

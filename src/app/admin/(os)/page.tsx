import type { Metadata } from "next";
import Link from "next/link";
import { Bot, CalendarPlus, ClipboardCheck, ImagePlus, Lock, PenLine, UserPlus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { canAccessModule } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { serverEnv } from "@/lib/env";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { Card, Notice, PageHeader, StatCard } from "@/components/admin/ui";
import { getDisplayNames, startOfMonthUB } from "../_lib/server";
import { AUDIT_ACTION_LABELS, AUDIT_ENTITY_LABELS } from "../_lib/labels";

export const metadata: Metadata = { title: "Хянах самбар" };

const FLAG_LABELS: Record<string, string> = {
  ai_assistant: "AI туслах",
  feedback_form: "Санал хүсэлтийн маягт",
  membership_applications: "Гишүүнчлэлийн өргөдөл",
  event_registration: "Онлайн бүртгэл",
  safeguarding_reporting: "Хамгааллын мэдээллийн суваг",
  maintenance_mode: "Засварын горим",
};

function aiKeyConfigured() {
  try {
    return !!serverEnv().OPENROUTER_API_KEY;
  } catch {
    return false;
  }
}

export default async function DashboardPage(props: PageProps<"/admin">) {
  const user = await requireStaff(undefined, "/admin");
  const sp = await props.searchParams;
  const can = (m: Parameters<typeof canAccessModule>[1]) => canAccessModule(user.roles, m);
  const supabase = await createClient();
  const now = new Date().toISOString();

  // Real numbers only: head-only count queries, each limited by RLS for this user.
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const [pending, members, upcoming, published, openFeedback, regsMonth, flagsRes, auditRes] = await Promise.all([
    can("applications") ? count(supabase.from("membership_applications").select("id", { count: "exact", head: true }).in("status", ["submitted", "under_review", "info_requested"])) : null,
    can("members") ? count(supabase.from("memberships").select("id", { count: "exact", head: true }).eq("active", true)) : null,
    can("events") ? count(supabase.from("events").select("id", { count: "exact", head: true }).in("status", ["published", "scheduled"]).gte("starts_at", now)) : null,
    can("news") ? count(supabase.from("news_posts").select("id", { count: "exact", head: true }).in("status", ["published", "scheduled"]).lte("publish_at", now)) : null,
    can("feedback") ? count(supabase.from("feedback").select("id", { count: "exact", head: true }).in("status", ["received", "in_review"])) : null,
    can("registrations") ? count(supabase.from("event_registrations").select("id", { count: "exact", head: true }).neq("status", "cancelled").gte("created_at", startOfMonthUB())) : null,
    supabase.from("feature_flags").select("key, enabled, locked").order("key"),
    can("audit") ? supabase.from("audit_logs").select("id, actor_id, action, entity_type, created_at").order("created_at", { ascending: false }).limit(8) : Promise.resolve({ data: null }),
  ]);
  const flags = flagsRes.data ?? [];
  const audit = auditRes.data ?? [];
  const actors = await getDisplayNames(audit.map((a) => a.actor_id), supabase);
  const ai = flags.find((f) => f.key === "ai_assistant");
  const keyConfigured = aiKeyConfigured();

  const stats = [
    pending !== null && { label: "Хүлээгдэж буй өргөдөл", value: pending, href: "/admin/applications", tone: "orange" as const },
    members !== null && { label: "Идэвхтэй гишүүд", value: members, href: "/admin/members", tone: "blue" as const },
    upcoming !== null && { label: "Удахгүй болох арга хэмжээ", value: upcoming, href: "/admin/events", tone: "green" as const },
    published !== null && { label: "Нийтлэгдсэн мэдээ", value: published, href: "/admin/news?status=published", tone: "purple" as const },
    openFeedback !== null && { label: "Нээлттэй санал хүсэлт", value: openFeedback, href: "/admin/feedback", tone: "red" as const },
    regsMonth !== null && { label: "Энэ сарын бүртгэл", value: regsMonth, href: "/admin/registrations", tone: "sky" as const },
  ].filter((x): x is Exclude<typeof x, false> => !!x);

  const actions = [
    can("news") && { href: "/admin/news/new", label: "Мэдээ бичих", icon: PenLine },
    can("events") && { href: "/admin/events/new", label: "Арга хэмжээ үүсгэх", icon: CalendarPlus },
    can("applications") && { href: "/admin/applications", label: "Өргөдөл хянах", icon: ClipboardCheck },
    can("media") && { href: "/admin/media", label: "Зураг байршуулах", icon: ImagePlus },
    can("knowledge") && { href: "/admin/knowledge/new", label: "Туслахад мэдлэг нэмэх", icon: Bot },
    can("users") && { href: "/admin/users", label: "Эрх олгох", icon: UserPlus },
  ].filter((x): x is Exclude<typeof x, false> => !!x);

  return (
    <>
      <PageHeader title="Хянах самбар" description="Council OS — Дархан-Уул аймгийн Хүүхдийн Зөвлөлийн дотоод удирдлага." />
      {sp.denied && <Notice tone="warn" className="mb-5">Таны эрхээр тэр хэсэгт нэвтрэх боломжгүй. Шаардлагатай бол супер админд хандана уу.</Notice>}

      {stats.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((s) => <StatCard key={s.label} label={s.label} value={s.value} href={s.href} tone={s.tone} />)}
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {actions.length > 0 && (
            <Card title="Хурдан үйлдэл">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {actions.map((a) => (
                  <Link key={a.href} href={a.href} className="flex items-center gap-3 rounded-2xl bg-paper-2/70 px-4 py-3 text-sm font-semibold text-ink ring-1 ring-transparent transition hover:bg-white hover:ring-line">
                    <span className="grid size-9 place-items-center rounded-xl bg-blue text-white"><a.icon className="size-4" aria-hidden /></span>
                    {a.label}
                  </Link>
                ))}
              </div>
            </Card>
          )}
          {can("audit") && (
            <Card title="Сүүлийн үйлдлүүд" actions={<Link href="/admin/audit" className="text-sm font-semibold text-blue hover:underline">Бүгдийг харах</Link>}>
              {audit.length ? (
                <ol className="divide-y divide-line">
                  {audit.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                      <span className="text-ink">
                        <strong className="font-semibold">{a.actor_id ? (actors.get(a.actor_id) ?? "Хэрэглэгч") : "Систем"}</strong>{" "}
                        {(AUDIT_ACTION_LABELS[a.action] ?? a.action).toLowerCase()} — {AUDIT_ENTITY_LABELS[a.entity_type] ?? a.entity_type}
                      </span>
                      <span className="text-xs text-ink-3">{formatDateTime(a.created_at)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-ink-3">Одоогоор бүртгэл алга.</p>
              )}
            </Card>
          )}
        </div>
        <Card title="Системийн төлөв">
          <ul className="divide-y divide-line">
            {flags.map((f) => (
              <li key={f.key} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="text-ink">{FLAG_LABELS[f.key] ?? f.key}</span>
                <span className="flex items-center gap-1.5">
                  {f.locked && <Lock className="size-3.5 text-purple" aria-label="Түгжээтэй" />}
                  <Badge tone={f.enabled ? "green" : "neutral"}>{f.enabled ? "Асаалттай" : "Унтраалттай"}</Badge>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-3 text-sm">
            <Notice>
              <strong>AI туслах:</strong>{" "}
              {ai?.enabled
                ? keyConfigured
                  ? "асаалттай. OpenRouter үнэгүй загварыг хаасан эсвэл хариу өгөхгүй бол туслах автоматаар «Түгээмэл асуулт» (FAQ) горимд шилжиж, мэдлэгийн сангаас хариулна."
                  : "асаалттай боловч OpenRouter түлхүүр тохируулаагүй тул FAQ горимоор ажиллаж байна."
                : "унтраалттай — сайтын туслах FAQ горимоор, зөвхөн мэдлэгийн сан болон нийтийн агуулгаас хариулна."}
            </Notice>
            <Notice tone="warn">Хүүхэд хамгааллын мэдээллийн суваг насанд хүрэгчдийн баг батлагдах хүртэл түгжээтэй.</Notice>
          </div>
          {can("settings") && <Link href="/admin/settings" className="mt-4 inline-block text-sm font-semibold text-blue hover:underline">Тохиргоо руу</Link>}
        </Card>
      </div>
    </>
  );
}

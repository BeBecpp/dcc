import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bell, CalendarCheck, FileText, KeyRound, LayoutDashboard, LogOut, ShieldCheck, Sparkles, Trash2, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { isStaff, ROLE_LABELS } from "@/lib/auth/roles";
import { phoneFromMemberEmail } from "@/lib/auth/login-id";
import { createClient } from "@/lib/supabase/server";
import { AGE_BAND_LABELS, APPLICATION_STATUS_LABELS, REGISTRATION_STATUS_LABELS, formatDate, formatDateTime } from "@/lib/format";
import { Badge, EmptyState } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { BrandArt } from "@/components/brand/Pattern";
import { ProfileForm } from "@/components/member/ProfileForm";
import { InfoRequestForm } from "@/components/member/InfoRequestForm";
import { signOut } from "@/app/(auth)/actions";
import { cancelRegistration, markAllRead, toggleDeletionRequest, withdrawApplication } from "./actions";

export const metadata: Metadata = { title: "Миний хуудас", robots: { index: false } };

const APP_TONE = { submitted: "blue", under_review: "orange", info_requested: "red", approved: "green", declined: "neutral", withdrawn: "neutral" } as const;

export default async function AccountPage(props: PageProps<"/account">) {
  const user = await requireUser("/account");
  const sp = await props.searchParams;
  const supabase = await createClient();
  const [{ data: profile }, { data: membership }, { data: applications }, { data: registrations }, { data: notifications }] = await Promise.all([
    supabase.from("profiles").select("display_name, age_band, deletion_requested_at, soum:soums(slug,name)").eq("id", user.id).maybeSingle(),
    supabase.from("memberships").select("since, term, active, soum:soums(name)").eq("user_id", user.id).eq("active", true).maybeSingle(),
    supabase.from("membership_applications").select("id, status, created_at, decided_at, applicant_message, motivation, soum:soums(name)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
    supabase.from("event_registrations").select("id, status, event:events(id, slug, title, starts_at, location_name)").eq("user_id", user.id).neq("status", "cancelled").order("created_at", { ascending: false }).limit(20),
    supabase.from("notifications").select("id, title, body, link, read_at, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(15),
  ]);
  const soum = profile?.soum as { slug: string; name: string } | null;
  const mSoum = membership?.soum as { name: string } | null;
  const name = profile?.display_name ?? "Найз";
  const phone = phoneFromMemberEmail(user.email);
  const staff = isStaff(user.roles);
  const unread = (notifications ?? []).filter((n) => !n.read_at).length;
  const cutoff = new Date(new Date().getTime() - 6 * 3600_000);
  const upcoming = (registrations ?? []).filter((r) => r.event && new Date((r.event as { starts_at: string }).starts_at) > cutoff);

  return (
    <div className="bg-paper-2/60">
      <section className="relative overflow-hidden bg-blue-night text-white">
        <BrandArt name="grid-outline" className="absolute -top-20 -right-32 w-[54rem] max-w-none opacity-[0.07] invert" sizes="54rem" />
        <div className="container-x relative grid items-end gap-10 py-12 lg:grid-cols-[1fr_auto] lg:py-16">
          <div>
            {sp.welcome && <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-green px-3 py-1 text-sm font-semibold"><Sparkles className="size-4" aria-hidden />Бүртгэл амжилттай үүслээ!</p>}
            {sp.applied && <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-green px-3 py-1 text-sm font-semibold"><Sparkles className="size-4" aria-hidden />Өргөдөл илгээгдлээ!</p>}
            {sp.password && <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-green px-3 py-1 text-sm font-semibold"><KeyRound className="size-4" aria-hidden />Нууц үг солигдлоо.</p>}
            <p className="eyebrow text-white/60">Миний хуудас</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Сайн уу, {name.split(" ")[0]}!</h1>
            <div className="mt-6 flex flex-wrap gap-3">
              {!membership && <ButtonLink href="/join" variant="accent">Гишүүн болох</ButtonLink>}
              <ButtonLink href="/events" variant="light">Арга хэмжээ</ButtonLink>
              {staff && <ButtonLink href="/admin" variant="light"><LayoutDashboard className="size-4" aria-hidden />Удирдлагын самбар</ButtonLink>}
            </div>
          </div>
          {/* Digital member card */}
          <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-br from-white to-paper-2 p-6 text-ink shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] sm:w-[22rem]">
            <BrandArt name="block-gradient-outline" className="absolute -right-16 -bottom-8 w-[26rem] max-w-none opacity-40" sizes="26rem" />
            <div className="relative flex items-start justify-between">
              <Image src="/brand/mhz-logo-full.png" alt="" width={1200} height={287} className="h-8 w-auto" />
              {membership ? <Badge tone="green">Гишүүн</Badge> : <Badge>Бүртгэлтэй</Badge>}
            </div>
            <div className="relative mt-8 flex items-end justify-between gap-3">
              <div>
                <p className="font-display text-xl font-bold leading-tight">{name}</p>
                <p className="mt-1 text-sm text-ink-2">{membership ? (mSoum ? `${mSoum.name} сумын Хүүхдийн зөвлөл` : "Аймгийн Хүүхдийн зөвлөл") : "Хүүхдийн зөвлөлийн сайтын хэрэглэгч"}</p>
                {membership?.term && <p className="mt-1 text-xs font-semibold text-ink-3">{membership.term} оны бүрэлдэхүүн</p>}
                {user.roles.filter((r) => r !== "member").length > 0 && <p className="mt-2 text-xs font-semibold text-blue">{user.roles.filter((r) => r !== "member").map((r) => ROLE_LABELS[r]).join(" · ")}</p>}
              </div>
              <Dazukhan state="idle" size={92} />
            </div>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-6 py-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card icon={FileText} title="Гишүүнчлэлийн өргөдөл">
            {applications?.length ? (
              <ul className="divide-y divide-line">
                {applications.map((a) => (
                  <li key={a.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">{(a.soum as { name: string } | null)?.name} сум · {formatDate(a.created_at)}</p>
                        {a.decided_at && <p className="text-sm text-ink-3">Шийдвэрлэсэн: {formatDate(a.decided_at)}</p>}
                      </div>
                      <Badge tone={APP_TONE[a.status]}>{APPLICATION_STATUS_LABELS[a.status]}</Badge>
                    </div>
                    {a.status === "info_requested" && (
                      <div className="mt-3 rounded-2xl bg-orange/10 p-4">
                        {a.applicant_message && <p className="text-sm"><span className="font-semibold">Зохицуулагчийн асуулт:</span> {a.applicant_message}</p>}
                        <InfoRequestForm id={a.id} motivation={a.motivation} />
                      </div>
                    )}
                    {["submitted", "under_review", "info_requested"].includes(a.status) && (
                      <form action={withdrawApplication} className="mt-2"><input type="hidden" name="id" value={a.id} /><button className="text-sm font-semibold text-ink-3 hover:text-red-ink">Өргөдлөө буцаах</button></form>
                    )}
                  </li>
                ))}
              </ul>
            ) : membership ? <p className="text-ink-2">Та зөвлөлийн гишүүн. Өргөдөл шаардлагагүй.</p> : (
              <EmptyState title="Өргөдөл өгөөгүй байна" body="Хүүхдийн зөвлөлд нэгдэх өргөдлөө 3 алхмаар илгээгээрэй." action={<ButtonLink href="/join" variant="accent" size="sm">Өргөдөл өгөх</ButtonLink>} />
            )}
          </Card>

          <Card icon={CalendarCheck} title="Миний арга хэмжээ">
            {upcoming.length ? (
              <ul className="divide-y divide-line">
                {upcoming.map((r) => {
                  const e = r.event as { id: string; slug: string; title: string; starts_at: string; location_name: string | null };
                  return (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                      <div>
                        <Link href={`/events/${e.slug}`} className="font-semibold hover:underline">{e.title}</Link>
                        <p className="text-sm text-ink-3">{formatDateTime(e.starts_at)}{e.location_name ? ` · ${e.location_name}` : ""}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone={r.status === "confirmed" ? "green" : "orange"}>{REGISTRATION_STATUS_LABELS[r.status]}</Badge>
                        <form action={cancelRegistration}><input type="hidden" name="event_id" value={e.id} /><button className="text-sm font-semibold text-ink-3 hover:text-red-ink">Цуцлах</button></form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : <EmptyState title="Бүртгүүлсэн арга хэмжээ алга" body="Сонирхолтой арга хэмжээнд бүртгүүлээрэй." action={<ButtonLink href="/events" size="sm" variant="secondary">Арга хэмжээ үзэх</ButtonLink>} />}
          </Card>
        </div>

        <div className="space-y-6">
          <Card icon={Bell} title="Мэдэгдэл" action={unread > 0 ? <form action={markAllRead}><button className="text-sm font-semibold text-blue hover:underline">Бүгдийг уншсан</button></form> : null}>
            {notifications?.length ? (
              <ul className="space-y-2">
                {notifications.map((n) => (
                  <li key={n.id} className={`rounded-2xl p-3 ${n.read_at ? "bg-paper" : "bg-sky/10 ring-1 ring-sky/30"}`}>
                    <p className="font-semibold">{n.title}</p>
                    {n.body && <p className="text-sm text-ink-2">{n.body}</p>}
                    <p className="mt-1 text-xs text-ink-3">{formatDateTime(n.created_at)}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-ink-3">Шинэ мэдэгдэл алга.</p>}
          </Card>

          <Card icon={UserRound} title="Миний мэдээлэл">
            <dl className="mb-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-paper p-3"><dt className="text-ink-3">Нэвтрэх</dt><dd className="font-semibold">{phone ?? user.email}</dd></div>
              <div className="rounded-2xl bg-paper p-3"><dt className="text-ink-3">Насны бүлэг</dt><dd className="font-semibold">{profile?.age_band ? AGE_BAND_LABELS[profile.age_band] : "—"}</dd></div>
            </dl>
            <ProfileForm defaults={{ display_name: profile?.display_name ?? "", age_band: profile?.age_band ?? "", soum: soum?.slug ?? "" }} />
          </Card>

          <Card icon={ShieldCheck} title="Аюулгүй байдал ба нууцлал">
            <div className="space-y-3">
              <Link href="/account/password" className="flex items-center gap-3 rounded-2xl bg-paper p-3 font-semibold hover:bg-paper-3"><KeyRound className="size-5 text-blue" aria-hidden />Нууц үг солих</Link>
              <form action={toggleDeletionRequest} className="rounded-2xl bg-paper p-3">
                <input type="hidden" name="request" value={profile?.deletion_requested_at ? "0" : "1"} />
                {profile?.deletion_requested_at ? (
                  <p className="text-sm">Бүртгэл устгах хүсэлт {formatDate(profile.deletion_requested_at)}-нд илгээгдсэн. <button className="font-semibold text-blue underline">Цуцлах</button></p>
                ) : (
                  <button className="flex items-center gap-3 font-semibold text-red-ink"><Trash2 className="size-5" aria-hidden />Бүртгэл ба мэдээллээ устгуулах хүсэлт</button>
                )}
              </form>
              <form action={signOut}><button className="flex w-full items-center gap-3 rounded-2xl bg-paper p-3 font-semibold hover:bg-paper-3"><LogOut className="size-5" aria-hidden />Гарах</button></form>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Card({ icon: Icon, title, children, action }: { icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-lg font-semibold"><span className="grid size-9 place-items-center rounded-xl bg-blue/10 text-blue"><Icon className="size-5" aria-hidden /></span>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { GRANTABLE_ROLES } from "@/lib/auth/roles";
import { phoneFromMemberEmail } from "@/lib/auth/login-id";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Section";
import { Card, Notice, PageHeader } from "@/components/admin/ui";
import { getSoumOptions } from "../../_lib/server";
import { CreateAccountForm } from "./CreateAccountForm";
import { ResetPasswordButton, RoleToggles, SoumScopes } from "./UserControls";

export const metadata: Metadata = { title: "Хэрэглэгч, эрх" };
const PAGE = 40;

export default async function UsersPage(props: PageProps<"/admin/users">) {
  const me = await requireStaff(["super_admin"], "/admin/users");
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const supabase = await createClient();
  const [soums, { data, error }] = await Promise.all([
    getSoumOptions(supabase),
    supabase.rpc("admin_list_users", { p_search: q || null, p_limit: PAGE + 1, p_offset: (page - 1) * PAGE }),
  ]);
  const all = data ?? [];
  const users = all.slice(0, PAGE);
  const hasNext = all.length > PAGE;
  const slugToId = new Map(soums.map((s) => [s.slug, s.id]));
  const href = (p: number) => `/admin/users?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <>
      <PageHeader title="Хэрэглэгч, эрх" description="Бүртгэлтэй хэрэглэгчдэд ажилтны эрх олгох, сумын хамрах хүрээ тохируулах, шинэ бүртгэл үүсгэх, нууц үг сэргээх." />
      <Notice className="mb-5">
        Эрх олгосны дараа тухайн хэрэглэгч дахин нэвтэрч, хоёр шатлалт баталгаажуулалт тохируулсны дараа л удирдлагын хэсэгт орно.
        «Сумын админ» эрхэд доорх сумын хамрах хүрээг заавал сонгоно. Хүүхэд хамгааллын мэдээлэлд супер админ автоматаар хандахгүй.
      </Notice>
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_26rem]">
        <section className="min-w-0">
          <form action="/admin/users" method="get" className="mb-4 flex gap-2" role="search">
            <label htmlFor="user-q" className="sr-only">Хэрэглэгч хайх</label>
            <input id="user-q" name="q" defaultValue={q} placeholder="Нэр, утас эсвэл имэйлээр хайх…" className="field-input h-11 flex-1 py-2 text-sm" />
            <button type="submit" className="h-11 rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-blue-deep">Хайх</button>
          </form>
          {error ? (
            <Notice tone="danger">Хэрэглэгчдийн жагсаалтыг ачаалж чадсангүй. Супер админ эрх болон хоёр шатлалт баталгаажуулалтаа шалгана уу.</Notice>
          ) : users.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-white/60 px-6 py-14 text-center text-ink-3">Хэрэглэгч олдсонгүй.</div>
          ) : (
            <ul className="space-y-3">
              {users.map((u) => {
                const phone = phoneFromMemberEmail(u.email);
                const isSelf = u.id === me.id;
                const scopeIds = u.soum_slugs.map((s) => slugToId.get(s)).filter((x): x is string => !!x);
                return (
                  <li key={u.id} className="rounded-[var(--radius-card)] bg-white p-4 ring-1 ring-line sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">
                          {u.display_name || "Нэргүй"}
                          {isSelf && <Badge tone="blue" className="ml-2">Та</Badge>}
                        </p>
                        <p className="text-sm text-ink-3">{phone ? `Утас: ${phone}` : u.email}</p>
                        <p className="mt-0.5 text-xs text-ink-3">
                          Бүртгүүлсэн: {formatDateTime(u.created_at)} · Сүүлд нэвтэрсэн: {u.last_sign_in_at ? formatDateTime(u.last_sign_in_at) : "хэзээ ч"}
                        </p>
                      </div>
                      {!isSelf && <ResetPasswordButton userId={u.id} email={u.email} isPhone={!!phone} />}
                    </div>
                    <div className="mt-4 space-y-3 border-t border-line pt-3">
                      <div>
                        <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink-3 uppercase">Эрх</p>
                        <RoleToggles userId={u.id} initial={u.roles} isSelf={isSelf} grantable={GRANTABLE_ROLES} />
                      </div>
                      <div>
                        <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink-3 uppercase">Сумын хамрах хүрээ (сумын админд)</p>
                        <SoumScopes userId={u.id} soums={soums} initial={scopeIds} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <nav aria-label="Хуудаслалт" className="mt-4 flex justify-between text-sm">
            {page > 1 ? <Link href={href(page - 1)} className="rounded-full bg-white px-3 py-1.5 font-semibold ring-1 ring-line hover:ring-ink-3">Өмнөх</Link> : <span />}
            {hasNext && <Link href={href(page + 1)} className="rounded-full bg-white px-3 py-1.5 font-semibold ring-1 ring-line hover:ring-ink-3">Дараах</Link>}
          </nav>
        </section>
        <aside id="create">
          <Card title="Шинэ бүртгэл үүсгэх" description="Утасгүй, имэйлгүй гишүүн эсвэл шинэ ажилтанд бүртгэл нээх.">
            <CreateAccountForm soums={soums} grantable={GRANTABLE_ROLES} />
          </Card>
        </aside>
      </div>
    </>
  );
}

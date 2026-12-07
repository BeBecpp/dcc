import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, hasAnyRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { asLeaders, asStats } from "@/lib/data/public";
import { Notice, PageHeader } from "@/components/admin/ui";
import { isUuid } from "../../../_lib/server";
import { CouncilForm } from "../CouncilForm";

export const metadata: Metadata = { title: "Сумын зөвлөл засах" };

export default async function EditCouncilPage(props: PageProps<"/admin/councils/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.councils, `/admin/councils/${id}`);
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const { data: s } = await supabase.from("soums").select("id, name, council_name, intro, leadership, stats, public_email, public_phone, facebook_url, content_verified, area_km2").eq("id", id).maybeSingle();
  if (!s) notFound();
  const editable = hasAnyRole(user.roles, ["super_admin", "council_admin"]) || user.soumIds.includes(s.id);
  return (
    <>
      <PageHeader title={s.name} description={s.area_km2 ? `Нутаг дэвсгэр: ${s.area_km2} км² (geoBoundaries) — лавлах мэдээлэл тул энд засахгүй.` : undefined} back={{ href: "/admin/councils", label: "Сумын зөвлөлүүд" }} />
      {!editable && <Notice tone="warn" className="mb-5">Энэ сум таны хариуцах хүрээнд байхгүй тул хадгалах боломжгүй.</Notice>}
      <CouncilForm
        values={{
          id: s.id,
          council_name: s.council_name,
          intro: s.intro,
          leadership: asLeaders(s.leadership).map((l) => ({ role: l.role, name: l.name })),
          stats: asStats(s.stats).map((x) => ({ label: x.label, value: x.value, source: x.source ?? "" })),
          public_email: s.public_email,
          public_phone: s.public_phone,
          facebook_url: s.facebook_url,
          content_verified: s.content_verified,
        }}
      />
    </>
  );
}

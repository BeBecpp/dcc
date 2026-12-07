import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { Card, Notice, PageHeader } from "@/components/admin/ui";
import { isUuid } from "../../../_lib/server";
import { ConsentForm } from "../ConsentForm";

export const metadata: Metadata = { title: "Зөвшөөрөл" };

export default async function EditConsentPage(props: PageProps<"/admin/consents/[id]">) {
  const { id } = await props.params;
  await requireStaff(MODULE_ACCESS.consents, `/admin/consents/${id}`);
  if (!isUuid(id)) notFound();
  const sp = await props.searchParams;
  const supabase = await createClient();
  const [{ data: c }, { count }] = await Promise.all([
    supabase.from("publication_consents").select("id, title, scope, obtained_from, document_reference, obtained_at, expires_at, revoked_at").eq("id", id).maybeSingle(),
    supabase.from("media_assets").select("id", { count: "exact", head: true }).eq("consent_id", id),
  ]);
  if (!c) notFound();
  return (
    <>
      <PageHeader title={c.title} description={`Энэ зөвшөөрөлтэй холбоотой зураг: ${count ?? 0}`} back={{ href: "/admin/consents", label: "Зөвшөөрлүүд" }} />
      {sp.created && <Notice tone="success" className="mb-5">Зөвшөөрлийн бүртгэл үүслээ.</Notice>}
      <Card className="max-w-3xl"><ConsentForm values={c} /></Card>
    </>
  );
}

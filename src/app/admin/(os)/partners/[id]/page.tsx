import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Card, PageHeader } from "@/components/admin/ui";
import { getMediaOptions, isUuid } from "../../../_lib/server";
import { PartnerForm } from "../PartnerForm";
import { deletePartner } from "../actions";

export const metadata: Metadata = { title: "Хамтрагч засах" };

export default async function EditPartnerPage(props: PageProps<"/admin/partners/[id]">) {
  const { id } = await props.params;
  await requireStaff(MODULE_ACCESS.partners, `/admin/partners/${id}`);
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const [{ data: p }, media] = await Promise.all([supabase.from("partners").select("id, name, url, logo_path, approved, sort_order").eq("id", id).maybeSingle(), getMediaOptions(supabase)]);
  if (!p) notFound();
  return (
    <>
      <PageHeader
        title={p.name}
        back={{ href: "/admin/partners", label: "Хамтрагчид" }}
        actions={<ActionButton action={deletePartner.bind(null, p.id)} variant="ghost" confirm="Энэ хамтрагчийг устгах уу?"><Trash2 className="size-4 text-red-ink" aria-hidden />Устгах</ActionButton>}
      />
      <Card className="max-w-2xl"><PartnerForm values={p} media={media} /></Card>
    </>
  );
}

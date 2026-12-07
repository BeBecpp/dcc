import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Notice, PageHeader } from "@/components/admin/ui";
import { allowedSoums, canPublish, getSoumOptions, isUuid, statusOptions } from "../../../_lib/server";
import { OpportunityForm } from "../OpportunityForm";
import { deleteOpportunity } from "../actions";

export const metadata: Metadata = { title: "Боломж засах" };

export default async function EditOpportunityPage(props: PageProps<"/admin/opportunities/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.opportunities, `/admin/opportunities/${id}`);
  if (!isUuid(id)) notFound();
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: o } = await supabase.from("opportunities").select("id, title, slug, summary, body_html, kind, soum_id, deadline, age_bands, status, publish_at").eq("id", id).maybeSingle();
  if (!o) notFound();
  const soumList = await getSoumOptions(supabase);
  const scoped = allowedSoums(user, soumList);
  const soums = o.soum_id && !scoped.soums.some((s) => s.id === o.soum_id) ? [...scoped.soums, ...soumList.filter((s) => s.id === o.soum_id)] : scoped.soums;
  const publisher = canPublish(user, o.soum_id);
  return (
    <>
      <PageHeader
        title={o.title}
        back={{ href: "/admin/opportunities", label: "Боломжууд" }}
        actions={publisher ? <ActionButton action={deleteOpportunity.bind(null, o.id)} variant="ghost" confirm="Энэ боломжийг устгах уу?"><Trash2 className="size-4 text-red-ink" aria-hidden />Устгах</ActionButton> : null}
      />
      {sp.created && <Notice tone="success" className="mb-5">Боломж үүсгэгдлээ.</Notice>}
      <OpportunityForm values={o} soums={soums} allowAimag={scoped.allowAimag || o.soum_id === null} statusOptions={statusOptions(user, o.soum_id, false)} canPublish={publisher} />
    </>
  );
}

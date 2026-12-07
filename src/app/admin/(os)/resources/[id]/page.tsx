import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Notice, PageHeader } from "@/components/admin/ui";
import { canPublish, isUuid, statusOptions } from "../../../_lib/server";
import { ResourceForm } from "../ResourceForm";
import { deleteResource } from "../actions";

export const metadata: Metadata = { title: "Материал засах" };

export default async function EditResourcePage(props: PageProps<"/admin/resources/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.resources, `/admin/resources/${id}`);
  if (!isUuid(id)) notFound();
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: r } = await supabase.from("resources").select("id, title, description, category, file_path, external_url, is_transparency, status, publish_at").eq("id", id).maybeSingle();
  if (!r) notFound();
  const publisher = canPublish(user, null);
  return (
    <>
      <PageHeader
        title={r.title}
        back={{ href: "/admin/resources", label: "Материал" }}
        actions={publisher ? <ActionButton action={deleteResource.bind(null, r.id)} variant="ghost" confirm="Энэ материалыг (файлтай нь) устгах уу?"><Trash2 className="size-4 text-red-ink" aria-hidden />Устгах</ActionButton> : null}
      />
      {sp.created && <Notice tone="success" className="mb-5">Материал үүсгэгдлээ.</Notice>}
      <ResourceForm values={r} statusOptions={statusOptions(user, null, false, "global")} canPublish={publisher} />
    </>
  );
}

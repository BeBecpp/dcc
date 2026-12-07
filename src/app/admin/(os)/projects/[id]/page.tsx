import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Notice, PageHeader } from "@/components/admin/ui";
import { allowedSoums, canPublish, getMediaOptions, getSoumOptions, isUuid, statusOptions } from "../../../_lib/server";
import { ProjectForm } from "../ProjectForm";
import { deleteProject } from "../actions";

export const metadata: Metadata = { title: "Төсөл засах" };

export default async function EditProjectPage(props: PageProps<"/admin/projects/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.projects, `/admin/projects/${id}`);
  if (!isUuid(id)) notFound();
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: p } = await supabase.from("projects").select("id, title, slug, summary, body_html, soum_id, year, featured, cover_media_id, status, publish_at").eq("id", id).maybeSingle();
  if (!p) notFound();
  const [soumList, media] = await Promise.all([getSoumOptions(supabase), getMediaOptions(supabase)]);
  const scoped = allowedSoums(user, soumList);
  const soums = p.soum_id && !scoped.soums.some((s) => s.id === p.soum_id) ? [...scoped.soums, ...soumList.filter((s) => s.id === p.soum_id)] : scoped.soums;
  const publisher = canPublish(user, p.soum_id);
  return (
    <>
      <PageHeader
        title={p.title}
        back={{ href: "/admin/projects", label: "Төслүүд" }}
        actions={publisher ? <ActionButton action={deleteProject.bind(null, p.id)} variant="ghost" confirm="Энэ төслийг устгах уу?"><Trash2 className="size-4 text-red-ink" aria-hidden />Устгах</ActionButton> : null}
      />
      {sp.created && <Notice tone="success" className="mb-5">Төсөл үүсгэгдлээ.</Notice>}
      <ProjectForm values={p} soums={soums} allowAimag={scoped.allowAimag || p.soum_id === null} media={media} statusOptions={statusOptions(user, p.soum_id, false)} canPublish={publisher} />
    </>
  );
}

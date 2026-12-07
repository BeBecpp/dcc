import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { allowedSoums, getMediaOptions, getSoumOptions, statusOptions } from "../../../_lib/server";
import { ProjectForm } from "../ProjectForm";

export const metadata: Metadata = { title: "Шинэ төсөл" };

export default async function NewProjectPage() {
  const user = await requireStaff(MODULE_ACCESS.projects, "/admin/projects/new");
  const supabase = await createClient();
  const [soumList, media] = await Promise.all([getSoumOptions(supabase), getMediaOptions(supabase)]);
  const { soums, allowAimag } = allowedSoums(user, soumList);
  const options = statusOptions(user, null, true);
  return (
    <>
      <PageHeader title="Шинэ төсөл" back={{ href: "/admin/projects", label: "Төслүүд" }} />
      <ProjectForm values={{ title: "", slug: "", summary: null, body_html: "", soum_id: allowAimag ? null : (soums[0]?.id ?? null), year: null, featured: false, cover_media_id: null, status: "draft", publish_at: null }} soums={soums} allowAimag={allowAimag} media={media} statusOptions={options} canPublish={options.includes("published")} />
    </>
  );
}

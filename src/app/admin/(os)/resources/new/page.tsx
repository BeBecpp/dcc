import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { PageHeader } from "@/components/admin/ui";
import { statusOptions } from "../../../_lib/server";
import { ResourceForm } from "../ResourceForm";

export const metadata: Metadata = { title: "Шинэ материал" };

export default async function NewResourcePage() {
  const user = await requireStaff(MODULE_ACCESS.resources, "/admin/resources/new");
  const options = statusOptions(user, null, true, "global");
  return (
    <>
      <PageHeader title="Шинэ материал" back={{ href: "/admin/resources", label: "Материал" }} />
      <ResourceForm values={{ title: "", description: null, category: "general", file_path: null, external_url: null, is_transparency: false, status: "draft", publish_at: null }} statusOptions={options} canPublish={options.includes("published")} />
    </>
  );
}

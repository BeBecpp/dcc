import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { PageHeader } from "@/components/admin/ui";
import { allowedSoums, getSoumOptions, statusOptions } from "../../../_lib/server";
import { OpportunityForm } from "../OpportunityForm";

export const metadata: Metadata = { title: "Шинэ боломж" };

export default async function NewOpportunityPage() {
  const user = await requireStaff(MODULE_ACCESS.opportunities, "/admin/opportunities/new");
  const { soums, allowAimag } = allowedSoums(user, await getSoumOptions());
  const options = statusOptions(user, null, true);
  return (
    <>
      <PageHeader title="Шинэ боломж" back={{ href: "/admin/opportunities", label: "Боломжууд" }} />
      <OpportunityForm values={{ title: "", slug: "", summary: null, body_html: "", kind: "other", soum_id: allowAimag ? null : (soums[0]?.id ?? null), deadline: null, age_bands: [], status: "draft", publish_at: null }} soums={soums} allowAimag={allowAimag} statusOptions={options} canPublish={options.includes("published")} />
    </>
  );
}

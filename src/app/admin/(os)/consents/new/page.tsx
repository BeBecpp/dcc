import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { Card, PageHeader } from "@/components/admin/ui";
import { ConsentForm } from "../ConsentForm";

export const metadata: Metadata = { title: "Шинэ зөвшөөрөл" };

export default async function NewConsentPage() {
  await requireStaff(MODULE_ACCESS.consents, "/admin/consents/new");
  return (
    <>
      <PageHeader title="Шинэ зөвшөөрлийн бүртгэл" back={{ href: "/admin/consents", label: "Зөвшөөрлүүд" }} />
      <Card className="max-w-3xl"><ConsentForm values={{ title: "", scope: "", obtained_from: "guardian", document_reference: null, obtained_at: null, expires_at: null, revoked_at: null }} /></Card>
    </>
  );
}

import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { Card, PageHeader } from "@/components/admin/ui";
import { KnowledgeForm } from "../KnowledgeForm";

export const metadata: Metadata = { title: "Шинэ мэдлэг" };

export default async function NewKnowledgePage() {
  await requireStaff(MODULE_ACCESS.knowledge, "/admin/knowledge/new");
  return (
    <>
      <PageHeader title="Шинэ мэдлэг" back={{ href: "/admin/knowledge", label: "AI мэдлэгийн сан" }} />
      <Card className="max-w-3xl"><KnowledgeForm values={{ title: "", content: "", source_url: "/", status: "draft" }} /></Card>
    </>
  );
}

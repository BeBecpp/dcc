import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Card, Notice, PageHeader } from "@/components/admin/ui";
import { isUuid } from "../../../_lib/server";
import { KnowledgeForm } from "../KnowledgeForm";
import { deleteKnowledge } from "../actions";

export const metadata: Metadata = { title: "Мэдлэг засах" };

export default async function EditKnowledgePage(props: PageProps<"/admin/knowledge/[id]">) {
  const { id } = await props.params;
  await requireStaff(MODULE_ACCESS.knowledge, `/admin/knowledge/${id}`);
  if (!isUuid(id)) notFound();
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: k } = await supabase.from("ai_public_knowledge").select("id, title, content, source_url, status").eq("id", id).maybeSingle();
  if (!k) notFound();
  return (
    <>
      <PageHeader
        title={k.title}
        back={{ href: "/admin/knowledge", label: "AI мэдлэгийн сан" }}
        actions={<ActionButton action={deleteKnowledge.bind(null, k.id)} variant="ghost" confirm="Энэ мэдлэгийг устгах уу?"><Trash2 className="size-4 text-red-ink" aria-hidden />Устгах</ActionButton>}
      />
      {sp.created && <Notice tone="success" className="mb-5">Үүсгэгдлээ.</Notice>}
      <Card className="max-w-3xl"><KnowledgeForm values={k} /></Card>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Card, PageHeader } from "@/components/admin/ui";
import { isUuid } from "../../../_lib/server";
import { AnnouncementForm } from "../AnnouncementForm";
import { deleteAnnouncement } from "../actions";

export const metadata: Metadata = { title: "Зарлал засах" };

export default async function EditAnnouncementPage(props: PageProps<"/admin/announcements/[id]">) {
  const { id } = await props.params;
  await requireStaff(MODULE_ACCESS.announcements, `/admin/announcements/${id}`);
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const { data: a } = await supabase.from("announcements").select("id, message, link_url, level, starts_at, ends_at, active").eq("id", id).maybeSingle();
  if (!a) notFound();
  return (
    <>
      <PageHeader
        title="Зарлал засах"
        back={{ href: "/admin/announcements", label: "Зарлал" }}
        actions={<ActionButton action={deleteAnnouncement.bind(null, a.id)} variant="ghost" confirm="Энэ зарлалыг устгах уу?"><Trash2 className="size-4 text-red-ink" aria-hidden />Устгах</ActionButton>}
      />
      <Card className="max-w-2xl"><AnnouncementForm values={a} /></Card>
    </>
  );
}

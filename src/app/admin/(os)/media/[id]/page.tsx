import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, hasAnyRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { publicStorageUrl } from "@/lib/supabase/public-env";
import { formatDateTime } from "@/lib/format";
import { ActionButton } from "@/components/admin/ActionButton";
import { Card, KeyValue, PageHeader } from "@/components/admin/ui";
import { isUuid } from "../../../_lib/server";
import { MediaEditForm } from "../MediaEditForm";
import { deleteMediaAsset } from "../actions";
import { getValidConsents } from "../consents-data";

export const metadata: Metadata = { title: "Зураг" };

export default async function MediaDetailPage(props: PageProps<"/admin/media/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.media, `/admin/media/${id}`);
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const { data: m } = await supabase.from("media_assets").select("id, path, alt, credit, width, height, contains_children, consent_id, created_at").eq("id", id).maybeSingle();
  if (!m) notFound();
  const consents = await getValidConsents(supabase);
  if (m.consent_id && !consents.some((c) => c.id === m.consent_id)) consents.unshift({ id: m.consent_id, title: "Одоогийн зөвшөөрөл (хүчингүй болсон — солино уу)" });
  const url = publicStorageUrl("public-media", m.path);
  return (
    <>
      <PageHeader
        title="Зураг"
        back={{ href: "/admin/media", label: "Медиа сан" }}
        actions={hasAnyRole(user.roles, ["super_admin", "council_admin"]) ? (
          <ActionButton action={deleteMediaAsset.bind(null, m.id)} variant="ghost" confirm="Энэ зургийг медиа сангаас бүр мөсөн устгах уу? Ашиглагдаж буй мэдээ, хуудаснаас мөн алга болно.">
            <Trash2 className="size-4 text-red-ink" aria-hidden />Устгах
          </ActionButton>
        ) : null}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2">
            <Image src={url} alt={m.alt} fill unoptimized className="object-contain" />
          </div>
          <div className="mt-5">
            <KeyValue items={[
              { label: "Зам", value: <code className="text-xs break-all">{m.path}</code> },
              { label: "Хэмжээ", value: m.width && m.height ? `${m.width} × ${m.height}` : "—" },
              { label: "Байршуулсан", value: formatDateTime(m.created_at) },
              { label: "Нийтийн холбоос", value: <a href={url} target="_blank" rel="noreferrer" className="text-blue hover:underline">Нээх</a> },
            ]} />
          </div>
        </Card>
        <Card title="Мэдээлэл засах">
          <MediaEditForm values={m} consents={consents} />
        </Card>
      </div>
    </>
  );
}

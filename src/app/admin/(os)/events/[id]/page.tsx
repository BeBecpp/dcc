import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ticket, Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS, canAccessModule } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Notice, PageHeader } from "@/components/admin/ui";
import { allowedSoums, canPublish, getMediaOptions, getSoumOptions, isUuid, statusOptions } from "../../../_lib/server";
import { EventForm } from "../EventForm";
import { deleteEvent } from "../actions";

export const metadata: Metadata = { title: "Арга хэмжээ засах" };

export default async function EditEventPage(props: PageProps<"/admin/events/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.events, `/admin/events/${id}`);
  if (!isUuid(id)) notFound();
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: ev } = await supabase
    .from("events")
    .select("id, title, slug, summary, body_html, location_name, soum_id, starts_at, ends_at, capacity, registration_enabled, registration_opens_at, registration_deadline, waitlist_enabled, cover_media_id, status, publish_at")
    .eq("id", id)
    .maybeSingle();
  if (!ev) notFound();
  const [soumList, media] = await Promise.all([getSoumOptions(supabase), getMediaOptions(supabase)]);
  const scoped = allowedSoums(user, soumList);
  const soums = ev.soum_id && !scoped.soums.some((s) => s.id === ev.soum_id) ? [...scoped.soums, ...soumList.filter((s) => s.id === ev.soum_id)] : scoped.soums;
  const publisher = canPublish(user, ev.soum_id);

  return (
    <>
      <PageHeader
        title={ev.title}
        back={{ href: "/admin/events", label: "Арга хэмжээ" }}
        actions={
          <>
            {canAccessModule(user.roles, "registrations") && (
              <Link href={`/admin/events/${ev.id}/registrations`} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-ink-3">
                <Ticket className="size-4" aria-hidden />Бүртгэлүүд
              </Link>
            )}
            {publisher && (
              <ActionButton action={deleteEvent.bind(null, ev.id)} variant="ghost" confirm="Энэ арга хэмжээг устгах уу? Бүх бүртгэл мөн устна.">
                <Trash2 className="size-4 text-red-ink" aria-hidden />Устгах
              </ActionButton>
            )}
          </>
        }
      />
      {sp.created && <Notice tone="success" className="mb-5">Арга хэмжээ үүсгэгдлээ.</Notice>}
      <EventForm values={ev} soums={soums} allowAimag={scoped.allowAimag || ev.soum_id === null} media={media} statusOptions={statusOptions(user, ev.soum_id, false)} canPublish={publisher} />
    </>
  );
}

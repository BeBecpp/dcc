import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { allowedSoums, getMediaOptions, getSoumOptions, statusOptions } from "../../../_lib/server";
import { EventForm } from "../EventForm";

export const metadata: Metadata = { title: "Шинэ арга хэмжээ" };

export default async function NewEventPage() {
  const user = await requireStaff(MODULE_ACCESS.events, "/admin/events/new");
  const supabase = await createClient();
  const [soumList, media] = await Promise.all([getSoumOptions(supabase), getMediaOptions(supabase)]);
  const { soums, allowAimag } = allowedSoums(user, soumList);
  const options = statusOptions(user, null, true);
  return (
    <>
      <PageHeader title="Шинэ арга хэмжээ" back={{ href: "/admin/events", label: "Арга хэмжээ" }} />
      <EventForm
        values={{ title: "", slug: "", summary: null, body_html: "", location_name: null, soum_id: allowAimag ? null : (soums[0]?.id ?? null), starts_at: null, ends_at: null, capacity: null, registration_enabled: false, registration_opens_at: null, registration_deadline: null, waitlist_enabled: true, cover_media_id: null, status: "draft", publish_at: null }}
        soums={soums}
        allowAimag={allowAimag}
        media={media}
        statusOptions={options}
        canPublish={options.includes("published")}
      />
    </>
  );
}

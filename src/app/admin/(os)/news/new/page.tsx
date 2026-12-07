import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { allowedSoums, getMediaOptions, getSoumOptions, statusOptions } from "../../../_lib/server";
import { NewsForm } from "../NewsForm";

export const metadata: Metadata = { title: "Шинэ мэдээ" };

export default async function NewNewsPage() {
  const user = await requireStaff(MODULE_ACCESS.news, "/admin/news/new");
  const supabase = await createClient();
  const [{ data: categories }, soumList, media] = await Promise.all([
    supabase.from("news_categories").select("id, name").order("sort_order"),
    getSoumOptions(supabase),
    getMediaOptions(supabase),
  ]);
  const { soums, allowAimag } = allowedSoums(user, soumList);
  const options = statusOptions(user, null, true);
  return (
    <>
      <PageHeader title="Шинэ мэдээ" back={{ href: "/admin/news", label: "Мэдээ" }} />
      <NewsForm
        values={{ title: "", slug: "", excerpt: null, body_html: "", category_id: null, soum_id: allowAimag ? null : (soums[0]?.id ?? null), tags: [], cover_media_id: null, featured: false, status: "draft", publish_at: null, author_display: null, seo_title: null, seo_description: null }}
        categories={categories ?? []}
        soums={soums}
        allowAimag={allowAimag}
        media={media}
        statusOptions={options}
        canPublish={options.includes("published")}
      />
    </>
  );
}

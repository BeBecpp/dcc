import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, STATUS_LABELS } from "@/lib/format";
import { ActionButton } from "@/components/admin/ActionButton";
import { Card, Notice, PageHeader } from "@/components/admin/ui";
import { allowedSoums, canPublish, getDisplayNames, getMediaOptions, getSoumOptions, isUuid, statusOptions } from "../../../_lib/server";
import { NewsForm } from "../NewsForm";
import { deleteNews } from "../actions";

export const metadata: Metadata = { title: "Мэдээ засах" };

export default async function EditNewsPage(props: PageProps<"/admin/news/[id]">) {
  const { id } = await props.params;
  const user = await requireStaff(MODULE_ACCESS.news, `/admin/news/${id}`);
  if (!isUuid(id)) notFound();
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: post } = await supabase
    .from("news_posts")
    .select("id, title, slug, excerpt, body_html, category_id, soum_id, tags, cover_media_id, featured, status, publish_at, author_display, seo_title, seo_description, approved_at, created_at")
    .eq("id", id)
    .maybeSingle();
  if (!post) notFound();

  const [{ data: categories }, soumList, media, { data: revisions }] = await Promise.all([
    supabase.from("news_categories").select("id, name").order("sort_order"),
    getSoumOptions(supabase),
    getMediaOptions(supabase),
    supabase.from("news_revisions").select("id, title, status, edited_by, created_at").eq("post_id", id).order("created_at", { ascending: false }).limit(25),
  ]);
  const editors = await getDisplayNames((revisions ?? []).map((r) => r.edited_by), supabase);
  const scoped = allowedSoums(user, soumList);
  // Keep the current soum selectable even if outside the user's scope (RLS decides).
  const soums = post.soum_id && !scoped.soums.some((s) => s.id === post.soum_id) ? [...scoped.soums, ...soumList.filter((s) => s.id === post.soum_id)] : scoped.soums;
  const options = statusOptions(user, post.soum_id, false);
  const publisher = canPublish(user, post.soum_id);
  const live = (post.status === "published" || post.status === "scheduled") && post.publish_at && new Date(post.publish_at) <= new Date();

  return (
    <>
      <PageHeader
        title={post.title}
        back={{ href: "/admin/news", label: "Мэдээ" }}
        actions={
          <>
            {live && (
              <Link href={`/news/${post.slug}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-blue hover:bg-blue/10">
                <ExternalLink className="size-4" aria-hidden />Сайтад харах
              </Link>
            )}
            {publisher && (
              <ActionButton action={deleteNews.bind(null, post.id)} variant="ghost" confirm="Энэ мэдээг бүр мөсөн устгах уу? Засварын түүх мөн устна.">
                <Trash2 className="size-4 text-red-ink" aria-hidden />Устгах
              </ActionButton>
            )}
          </>
        }
      />
      {sp.created && <Notice tone="success" className="mb-5">Мэдээ үүсгэгдлээ. Үргэлжлүүлэн засварлах боломжтой.</Notice>}
      <NewsForm
        values={{ ...post, tags: post.tags ?? [] }}
        categories={categories ?? []}
        soums={soums}
        allowAimag={scoped.allowAimag || post.soum_id === null}
        media={media}
        statusOptions={options}
        canPublish={publisher}
      />
      <Card title="Засварын түүх" description="Гарчиг, товч агуулга, бие эсвэл төлөв өөрчлөгдөх бүрт автоматаар хадгалагдана." className="mt-6">
        {revisions?.length ? (
          <ol className="divide-y divide-line">
            {revisions.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span className="min-w-0 truncate font-medium text-ink">{r.title}</span>
                <span className="text-ink-3">
                  {STATUS_LABELS[r.status]} · {editors.get(r.edited_by ?? "") ?? "Ажилтан"} · {formatDateTime(r.created_at)}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-ink-3">Түүх алга.</p>
        )}
      </Card>
    </>
  );
}

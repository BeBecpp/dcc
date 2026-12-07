import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, PenLine } from "lucide-react";
import { getGallery, getNews, getNewsPost, mediaUrl } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { plainText } from "@/lib/security/sanitize";
import { SITE_URL } from "@/lib/supabase/public-env";
import { Badge, SectionHeading } from "@/components/ui/Section";
import { BrandPattern, BrandRule } from "@/components/brand/Pattern";
import { NewsCard } from "@/components/content/Cards";
import { RichText } from "@/components/public/RichText";
import { ShareLinks } from "@/components/public/ShareLinks";

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getNewsPost(slug);
  if (!post) return { title: "Мэдээ олдсонгүй", robots: { index: false } };
  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt || plainText(post.body_html ?? "", 180) || undefined;
  const cover = mediaUrl(post.cover?.path);
  return {
    title,
    description,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/news/${post.slug}`,
      publishedTime: post.publish_at ?? undefined,
      ...(cover ? { images: [{ url: cover, alt: post.cover?.alt || post.title }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function NewsPostPage({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const post = await getNewsPost(slug);
  if (!post) notFound();

  const [gallery, related] = await Promise.all([
    getGallery(post.gallery ?? []),
    getNews({ limit: 4, category: post.category?.slug }),
  ]);
  const relatedItems = related.items.filter((n) => n.id !== post.id).slice(0, 3);
  const cover = mediaUrl(post.cover?.path);
  const url = `${SITE_URL}/news/${post.slug}`;

  return (
    <article>
      <header className="relative overflow-hidden bg-paper-2">
        <div className="container-x relative pt-10 pb-12 lg:pt-14 lg:pb-16">
          <Link href="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> Бүх мэдээ
          </Link>
          <div className="mt-8 flex flex-wrap gap-2">
            {post.category && <Link href={`/news?category=${post.category.slug}`}><Badge tone="blue">{post.category.name}</Badge></Link>}
            {post.soum && <Link href={`/councils/${post.soum.slug}`}><Badge><MapPin className="size-3" aria-hidden />{post.soum.name}</Badge></Link>}
          </div>
          <h1 className="mt-5 max-w-4xl text-3xl leading-[1.1] font-semibold sm:text-5xl lg:text-[3.4rem]">{post.title}</h1>
          {post.excerpt && <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-2 sm:text-xl">{post.excerpt}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-3">
            {post.publish_at && (
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden /><time dateTime={post.publish_at}>{formatDate(post.publish_at)}</time></span>
            )}
            {post.author_display && <span className="inline-flex items-center gap-1.5"><PenLine className="size-4" aria-hidden />{post.author_display}</span>}
          </div>
        </div>
        <div aria-hidden className="absolute right-0 bottom-0 left-0 flex h-1.5">
          <span className="flex-1 bg-green" /><span className="flex-1 bg-orange" /><span className="flex-1 bg-blue" /><span className="flex-1 bg-purple" /><span className="flex-1 bg-red" /><span className="flex-1 bg-sky" />
        </div>
      </header>

      <div className="container-x py-12 lg:py-16">
        {cover ? (
          <figure className="relative -mt-2 overflow-hidden rounded-[2rem] bg-paper-2 shadow-[0_40px_80px_-40px_rgb(11_45_107/0.5)]">
            <div className="relative aspect-[16/8]">
              <Image src={cover} alt={post.cover?.alt ?? ""} fill priority sizes="(min-width: 1440px) 1340px, 100vw" className="object-cover" />
            </div>
            {post.cover?.alt && <figcaption className="px-6 py-3 text-sm text-ink-3">{post.cover.alt}</figcaption>}
          </figure>
        ) : (
          <div aria-hidden className="relative h-28 overflow-hidden rounded-[2rem] bg-blue sm:h-36">
            <BrandPattern tone="dark" className="opacity-70" />
          </div>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            <RichText html={post.body_html} className="max-w-[70ch] text-[1.1rem]" />

            {gallery.length > 0 && (
              <section aria-labelledby="gallery-h" className="mt-14">
                <div className="flex items-center gap-3"><BrandRule className="w-10" /><h2 id="gallery-h" className="text-2xl font-semibold">Зургийн цомог</h2></div>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {gallery.map((g, i) => {
                    const src = mediaUrl(g.path);
                    if (!src) return null;
                    return (
                      <a key={g.id} href={src} target="_blank" rel="noopener noreferrer" className={`group relative block overflow-hidden rounded-2xl bg-paper-2 ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                        <Image src={src} alt={g.alt ?? ""} width={g.width ?? 1200} height={g.height ?? 800} sizes="(min-width: 1024px) 30vw, 50vw" className="aspect-square h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      </a>
                    );
                  })}
                </div>
              </section>
            )}

            {post.tags?.length > 0 && (
              <ul className="mt-12 flex flex-wrap gap-2" aria-label="Шошго">
                {post.tags.map((t) => <li key={t}><Badge>#{t}</Badge></li>)}
              </ul>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
              <p className="eyebrow">Хуваалцах</p>
              <p className="mt-2 text-sm text-ink-2">Энэ мэдээг найзууддаа хүргээрэй.</p>
              <div className="mt-4"><ShareLinks url={url} title={post.title} /></div>
            </div>
          </aside>
        </div>
      </div>

      {relatedItems.length > 0 && (
        <section className="bg-paper-2 py-16 lg:py-20">
          <div className="container-x">
            <SectionHeading eyebrow="Үргэлжлүүлэн унших" title="Холбоотой мэдээ" />
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {relatedItems.map((n) => <NewsCard key={n.id} item={n} />)}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

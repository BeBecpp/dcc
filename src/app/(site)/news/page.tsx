import type { Metadata } from "next";
import { Newspaper, SearchX } from "lucide-react";
import { getCategories, getNews } from "@/lib/data/public";
import { PageHero, EmptyState } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { NewsCard } from "@/components/content/Cards";
import { Dazukhan } from "@/components/mascot/Dazukhan";
import { Chip, ChipRow } from "@/components/public/Chips";
import { Pagination } from "@/components/public/Pagination";
import { SearchBox } from "@/components/public/SearchBox";
import { buildQuery, cleanQuery, firstParam, pageParam } from "@/components/public/params";

export const metadata: Metadata = {
  title: "Мэдээ",
  description: "Дархан-Уул аймгийн Хүүхдийн Зөвлөлийн мэдээ, зарлал, арга хэмжээний тойм.",
  alternates: { canonical: "/news" },
};

const PAGE_SIZE = 12;

export default async function NewsPage({ searchParams }: PageProps<"/news">) {
  const sp = await searchParams;
  const q = cleanQuery(sp.q);
  const page = pageParam(sp.page);
  const categories = await getCategories();
  const categorySlug = firstParam(sp.category);
  const category = categories.find((c) => c.slug === categorySlug);
  const { items, count } = await getNews({ limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, category: category?.slug, q: q || undefined });
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const filtered = Boolean(q || category);

  return (
    <>
      <PageHero
        eyebrow="Мэдээлэл"
        title={<>Зөвлөлийн <span className="text-blue">мэдээ</span></>}
        intro="Зарлал, арга хэмжээний тойм, төсөл санаачилга, хүүхдийн эрхийн мэдээлэл — бүгд нэг дор."
      >
        <SearchBox action="/news" defaultValue={q} placeholder="Мэдээнээс хайх…" hidden={{ category: category?.slug }} className="mt-8 max-w-xl" label="Мэдээнээс хайх" />
      </PageHero>

      <section className="container-x py-12 lg:py-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <ChipRow label="Ангиллаар шүүх">
            <Chip href={`/news${buildQuery({ q })}`} active={!category}>Бүгд</Chip>
            {categories.map((c) => (
              <Chip key={c.id} href={`/news${buildQuery({ category: c.slug, q })}`} active={category?.slug === c.slug}>{c.name}</Chip>
            ))}
          </ChipRow>
          <p className="shrink-0 text-sm text-ink-3" aria-live="polite">
            {count > 0 ? <>Нийт <strong className="text-ink">{count}</strong> мэдээ{q && <> · «{q}»</>}</> : null}
          </p>
        </div>

        {items.length ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((n, i) => <NewsCard key={n.id} item={n} featured={i === 0 && page === 1 && !filtered} />)}
          </div>
        ) : filtered ? (
          <div className="mt-10">
            <EmptyState
              title="Тохирох мэдээ олдсонгүй"
              body={q ? `«${q}» гэсэн үгээр мэдээ олдсонгүй. Өөр үгээр хайж эсвэл шүүлтүүрээ цэвэрлээрэй.` : "Энэ ангилалд одоогоор мэдээ алга."}
              mascot={<span className="grid size-20 place-items-center rounded-full bg-paper-2"><SearchX className="size-9 text-ink-3" aria-hidden /></span>}
              action={<ButtonLink href="/news" variant="secondary" size="sm">Бүх мэдээ харах</ButtonLink>}
            />
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              title="Мэдээ удахгүй нийтлэгдэнэ"
              body="Зөвлөлийн анхны мэдээ, зарлал энд гарна. Тэр хүртэл арга хэмжээ, боломжуудтай танилцаарай."
              mascot={<Dazukhan state="thinking" size={130} />}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <ButtonLink href="/events" size="sm">Арга хэмжээ</ButtonLink>
                  <ButtonLink href="/about" size="sm" variant="secondary"><Newspaper className="size-4" aria-hidden />Бидний тухай</ButtonLink>
                </div>
              }
            />
          </div>
        )}

        <Pagination basePath="/news" page={page} totalPages={totalPages} params={{ q: q || undefined, category: category?.slug }} />
      </section>
    </>
  );
}

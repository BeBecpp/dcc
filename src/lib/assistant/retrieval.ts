import "server-only";
import { createAnonClient } from "@/lib/supabase/anon";

export type Snippet = { title: string; summary: string; url: string; kind: string };

/** Public-only retrieval (anon role): published knowledge + published site content. */
const STOP = new Set(["болох", "байна", "байдаг", "байх", "хаана", "хэрхэн", "яаж", "ямар", "юу", "юуг", "хэн", "хэзээ", "миний", "чиний", "энэ", "тэр", "гэж", "вэ", "бэ", "уу", "үү", "хийх", "хэрэгтэй", "талаар", "тухай", "болно", "өгөөч", "надад", "бид", "би"]);

export async function retrieve(question: string): Promise<Snippet[]> {
  const db = createAnonClient();
  const words = question.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w)).slice(0, 6);
  const [{ data: knowledge }, ...searches] = await Promise.all([
    db.from("ai_public_knowledge").select("title, content, source_url").eq("status", "published").limit(50),
    ...words.slice(0, 3).map((w) => db.rpc("search_public", { q: w.slice(0, Math.max(3, w.length - 2)), max_results: 4 })),
  ]);
  const scored = (knowledge ?? []).map((k) => {
    const hay = `${k.title} ${k.content}`.toLowerCase();
    const score = words.reduce((s, w) => s + (hay.includes(w.slice(0, Math.max(3, w.length - 2))) ? 1 : 0), 0);
    return { score, s: { title: k.title, summary: k.content, url: k.source_url, kind: "knowledge" } };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  const best = scored[0]?.score ?? 0;
  const knowledgeHits = scored.filter((x) => x.score >= Math.max(1, best)).map((x) => x.s);
  const site: Snippet[] = [];
  for (const r of searches) for (const row of r.data ?? []) if (!site.some((s) => s.url === row.url)) site.push({ title: row.title, summary: row.summary ?? "", url: row.url, kind: row.kind });
  return [...knowledgeHits.slice(0, 2), ...site.slice(0, 4)];
}

/** Answer without a model: the best-matching public snippets. */
export function fallbackAnswer(snippets: Snippet[]) {
  if (!snippets.length) {
    return "Энэ талаар сайтаас тодорхой мэдээлэл олдсонгүй. Та [Холбоо барих](/contact) хуудсаар зөвлөлд хандах эсвэл [Санал хүсэлт](/feedback) илгээж болно. Яаралтай үед **108** эсвэл **102** дугаарт залгаарай.";
  }
  const top = snippets.slice(0, 2);
  return "Сайтаас олдсон мэдээлэл:\n\n" + top.map((s) => `**${s.title}** — ${s.summary.slice(0, 260)}${s.summary.length > 260 ? "…" : ""} [Дэлгэрэнгүй](${s.url})`).join("\n\n");
}

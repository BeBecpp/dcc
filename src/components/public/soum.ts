import { asStats, type Soum } from "@/lib/data/public";
import type { MapSoum } from "@/components/map/DarkhanMap";

/** Colour per soum, matching the map tints. */
export const SOUM_TONE: Record<string, { bg: string; text: string; soft: string; hex: string }> = {
  darkhan: { bg: "bg-blue", text: "text-blue", soft: "bg-blue/10", hex: "#15489c" },
  khongor: { bg: "bg-green", text: "text-green-ink", soft: "bg-green/12", hex: "#13b24c" },
  orkhon: { bg: "bg-orange", text: "text-orange-ink", soft: "bg-orange/15", hex: "#f5841c" },
  "sharyn-gol": { bg: "bg-purple", text: "text-purple", soft: "bg-purple/10", hex: "#a53e99" },
};
export const toneFor = (slug: string) => SOUM_TONE[slug] ?? SOUM_TONE.darkhan;

export function statNumber(v: string | undefined) {
  if (!v) return null;
  const n = Number(v.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export const nf = new Intl.NumberFormat("mn-MN");

/** Area values come from geoBoundaries polygons (see reference data migration). */
export const AREA_SOURCE = "Талбайг geoBoundaries (ҮСХ, OCHA ROAP; CC BY 3.0 IGO) хилийн өгөгдлөөс тооцоолсон";

export function toMapSoum(s: Soum): MapSoum {
  return {
    slug: s.slug, name: s.name, councilName: s.council_name, intro: s.intro,
    population: statNumber(asStats(s.stats)[0]?.value), areaKm2: s.area_km2 ? Number(s.area_km2) : null,
  };
}

import { describe, expect, it } from "vitest";
import { formatDate, fromLocalInput, slugify, toLocalInput } from "@/lib/format";

describe("format (Asia/Ulaanbaatar)", () => {
  it("formats dates in Mongolian", () => {
    expect(formatDate("2026-12-07T03:00:00Z")).toBe("2026 оны 12-р сарын 7");
  });
  it("round-trips datetime-local values in UTC+8", () => {
    const iso = fromLocalInput("2026-12-24T18:30");
    expect(iso).toBe("2026-12-24T10:30:00.000Z");
    expect(toLocalInput(iso)).toBe("2026-12-24T18:30");
  });
  it("transliterates Mongolian Cyrillic slugs", () => {
    expect(slugify("Хүүхдийн эрхийн өдөр 2026")).toBe("khuukhdiin-erkhiin-udur-2026");
  });
});

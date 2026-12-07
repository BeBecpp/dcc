import { describe, expect, it } from "vitest";
import { sanitizeRichText, plainText } from "@/lib/security/sanitize";
import { safeNext } from "@/lib/safe-redirect";

describe("sanitizeRichText", () => {
  it("removes scripts, event handlers and javascript: links", () => {
    const out = sanitizeRichText(`<p onclick="x()">Hi<script>alert(1)</script></p><a href="javascript:alert(1)">x</a><img src=x onerror=alert(1)>`);
    expect(out).not.toMatch(/script|onclick|onerror|javascript:|<img/i);
    expect(out).toContain("<p>Hi</p>");
  });
  it("hardens external links", () => {
    expect(sanitizeRichText(`<a href="https://example.com">x</a>`)).toContain('rel="noopener noreferrer nofollow"');
  });
  it("plainText strips all tags", () => {
    expect(plainText("<b>Сайн</b> <i>уу</i>")).toBe("Сайн уу");
  });
});

describe("safeNext", () => {
  it("allows same-site paths only", () => {
    expect(safeNext("/events/x")).toBe("/events/x");
    expect(safeNext("//evil.com")).toBe("/account");
    expect(safeNext("https://evil.com")).toBe("/account");
    expect(safeNext("/\\evil.com")).toBe("/account");
    expect(safeNext("/login")).toBe("/account");
    expect(safeNext(undefined, "")).toBe("");
  });
});

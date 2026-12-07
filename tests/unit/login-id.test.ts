import { describe, expect, it } from "vitest";
import { loginIdToEmail, normalizePhone, passwordProblems, phoneFromMemberEmail, BOOTSTRAP_ADMIN_EMAIL } from "@/lib/auth/login-id";

describe("normalizePhone", () => {
  it("accepts 8-digit Mongolian mobile numbers with optional country code and spacing", () => {
    expect(normalizePhone("99112233")).toBe("99112233");
    expect(normalizePhone("+976 9911-2233")).toBe("99112233");
    expect(normalizePhone("97699112233")).toBe("99112233");
  });
  it("rejects numbers that are too short, too long or start with 0–4", () => {
    expect(normalizePhone("9911223")).toBeNull();
    expect(normalizePhone("991122334")).toBeNull();
    expect(normalizePhone("11223344")).toBeNull();
  });
});

describe("loginIdToEmail", () => {
  it("maps 'superadmin' to the bootstrap admin address", () => {
    expect(loginIdToEmail("  SuperAdmin ")).toBe(BOOTSTRAP_ADMIN_EMAIL);
  });
  it("maps phone numbers to the synthetic member domain", () => {
    expect(loginIdToEmail("88001122")).toBe("p88001122@members.darkhanchildrenscouncil.site");
  });
  it("passes real e-mail addresses through, lower-cased", () => {
    expect(loginIdToEmail("Someone@Example.com")).toBe("someone@example.com");
  });
  it("rejects anything else", () => {
    expect(loginIdToEmail("")).toBeNull();
    expect(loginIdToEmail("hello")).toBeNull();
  });
  it("round-trips the phone from a member e-mail", () => {
    expect(phoneFromMemberEmail("p88001122@members.darkhanchildrenscouncil.site")).toBe("88001122");
    expect(phoneFromMemberEmail("p88001122@evil.example")).toBeNull();
  });
});

describe("passwordProblems", () => {
  it("accepts a long mixed password", () => {
    expect(passwordProblems("Darkhan2026safe")).toEqual([]);
  });
  it("rejects short, digit-only, phone-containing and trivial passwords", () => {
    expect(passwordProblems("abc123").length).toBeGreaterThan(0);
    expect(passwordProblems("1234567890123").length).toBeGreaterThan(0);
    expect(passwordProblems("x99112233abc", ["99112233"]).length).toBeGreaterThan(0);
    expect(passwordProblems("admin123456789").length).toBeGreaterThan(0);
  });
});

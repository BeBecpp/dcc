import { describe, expect, it } from "vitest";
import { detectPii, isEmergency } from "@/lib/assistant/safety";

describe("assistant safety layer", () => {
  it("flags emergencies in Mongolian", () => {
    expect(isEmergency("Намайг зодож байна")).toBe(true);
    expect(isEmergency("амиа хорломоор санагдаж байна")).toBe(true);
    expect(isEmergency("Яаж гишүүн болох вэ?")).toBe(false);
  });
  it("detects personal data so it never reaches the model", () => {
    expect(detectPii("миний утас 99112233")).toBe("утасны дугаар");
    expect(detectPii("регистр УБ12345678")).toBe("регистрийн дугаар");
    expect(detectPii("mail me at kid@example.com")).toBe("имэйл хаяг");
    expect(detectPii("Арга хэмжээ хэзээ болох вэ?")).toBeNull();
  });
});

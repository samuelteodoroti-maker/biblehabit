import { describe, it, expect } from "vitest";
import { FOUNDATION_PLANS, isReformationInviteDay } from "@/lib/foundations";
import { formatPassage, isValidPassage } from "@/lib/liturgical";

describe("Fundamentos", () => {
  it("leituras exatas", () => {
    const m = Object.fromEntries(FOUNDATION_PLANS.map((p) => [p.title, p.days.map((d) => formatPassage(d.passage))]));
    expect(m["Cinco Solas"]).toEqual(["2 Timóteo 3:10-17", "Efésios 2:1-10", "Romanos 3:21-31", "1 Timóteo 2:1-7", "Romanos 11:33-36"]);
    expect(m["Palavra e Espírito"]).toEqual(["João 14:15-31", "João 16:5-15", "Atos 2", "Romanos 8", "1 Coríntios 12", "1 Coríntios 14", "Gálatas 5:16-26"]);
    expect(m["Batismo e vida nova"]).toEqual(["Mateus 3", "Mateus 28:16-20", "Atos 8:26-40", "Romanos 6:1-14", "Colossenses 2:6-15"]);
    FOUNDATION_PLANS.forEach((p) => p.days.forEach((d) => expect(isValidPassage(d.passage)).toBe(true)));
  });
  it("Cinco Solas começando em 27/10 termina em 31/10", () => {
    expect(isReformationInviteDay("2027-10-27")).toBe(true);
    expect(27 + FOUNDATION_PLANS[0].days.length - 1).toBe(31);
  });
});

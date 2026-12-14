import { describe, expect, it } from "vitest";
import { foundationPlan, guidedProgress, liturgicalPlan, pastUnread } from "@/lib/guided-plans";
import { liturgicalYearSegments } from "@/lib/liturgical";

describe("planos guiados", () => {
  it("Cinco Solas tem 5 dias e só conclui com os 5 marcados", () => {
    const p = foundationPlan("cinco-solas")!;
    expect(p.days).toHaveLength(5);
    expect(guidedProgress(p, new Set(["1", "2", "3", "4"])).complete).toBe(false);
    const all = guidedProgress(p, new Set(["1", "2", "3", "4", "5"]));
    expect(all.complete).toBe(true);
    expect(all.percent).toBe(100);
  });

  it("o próximo dia é o primeiro ainda não marcado", () => {
    const p = foundationPlan("cinco-solas")!;
    expect(guidedProgress(p, new Set(["1", "3"])).next?.key).toBe("2");
  });

  it("o ano completo tem um dia para cada dia do ano litúrgico", () => {
    const segs = liturgicalYearSegments(2026);
    const len = segs[segs.length - 1]!.end - segs[0]!.start + 1;
    expect(liturgicalPlan(2026, "year").days).toHaveLength(len);
  });

  it("leituras anteriores são só as de datas passadas não marcadas", () => {
    const p = liturgicalPlan(2026, "advent");
    const first = p.days[0]!.key, second = p.days[1]!.key, third = p.days[2]!.key;
    const past = pastUnread(p, new Set([first]), third);
    expect(past.map((d) => d.key)).toEqual([second]);
  });
});

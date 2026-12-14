import { describe, it, expect } from "vitest";
import { keyDates, fromIso, toIso, readingFor, formatPassage, isValidPassage, dayNum, READINGS, colorOf, weekLabel } from "@/lib/liturgical";

describe("datas", () => {
  it.each([
    [2027, "2027-02-10", "2027-03-28", "2027-05-16", "2027-11-28"],
    [2028, "2028-03-01", "2028-04-16", "2028-06-04", "2028-12-03"],
  ])("%i", (y, ash, eas, pen, adv) => {
    const k = keyDates(y);
    expect([toIso(k.ashWednesday), toIso(k.easter), toIso(k.pentecost), toIso(k.advent)]).toEqual([ash, eas, pen, adv]);
  });
});

describe("leituras do dia", () => {
  it.each([
    ["2026-12-13", "Sofonias 3:14-20"], ["2026-12-17", "Mateus 1:1-17"], ["2026-12-25", "Lucas 2:1-20"],
    ["2027-01-06", "Mateus 2:1-12"], ["2027-01-07", "João 1"], ["2027-02-10", "Joel 2:12-17"],
    ["2027-03-26", "João 19"], ["2027-03-28", "João 20:1-18"], ["2027-03-29", "Mateus 28"],
    ["2027-05-06", "Atos 1"], ["2027-05-16", "Atos 2"], ["2027-05-17", "Marcos 1"], ["2027-11-28", "Isaías 2:1-5"],
  ])("%s → %s", (d, ref) => expect(formatPassage(readingFor(fromIso(d)))).toBe(ref));

  it("listas têm o tamanho certo", () => {
    expect(READINGS.lent).toHaveLength(39);
    expect(READINGS.holyweek).toHaveLength(8);
    expect(READINGS.easter).toHaveLength(50);
    expect(READINGS.christmas).toHaveLength(13);
  });

  it("todo dia de 2026 a 2035 tem leitura válida", () => {
    for (let n = dayNum(2026, 1, 1); n <= dayNum(2035, 12, 31); n++) {
      const r = readingFor(n);
      expect(r && isValidPassage(r), toIso(n)).toBe(true);
    }
  });

  it("cores e semanas", () => {
    expect(colorOf(fromIso("2027-03-21"))).toBe("red");
    expect(colorOf(fromIso("2027-03-22"))).toBe("purple");
    expect(colorOf(fromIso("2027-05-16"))).toBe("red");
    expect(weekLabel(fromIso("2026-12-13"))).toBe("3ª semana do Advento");
  });
});

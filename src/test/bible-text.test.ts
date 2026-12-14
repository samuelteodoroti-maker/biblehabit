import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { BIBLE_CANON } from "@/lib/bible-canon";
import { ACTIVE_VERSES as DAILY_VERSES } from "@/lib/bible-verses";

const dir = join(process.cwd(), "public", "bible");
const load = (id: string) => JSON.parse(readFileSync(join(dir, `${id}.json`), "utf8")) as string[][];

describe("Bíblia Almeida 1911 no app", () => {
  it("tem 66 livros, 1.189 capítulos e versículos iguais ao cânon do app", () => {
    expect(readdirSync(dir).filter((f) => f.endsWith(".json"))).toHaveLength(66);
    let chapters = 0, verses = 0;
    for (const book of BIBLE_CANON) {
      const data = load(book.id);
      expect(data.map((c) => c.length)).toEqual(book.chapters.map((c) => c.verses));
      chapters += data.length;
      verses += data.reduce((a, c) => a + c.length, 0);
    }
    expect(chapters).toBe(1189);
    expect(verses).toBe(31103);
  });

  it("Apocalipse 12:18 foi juntado ao começo de 13:1", () => {
    const rev = load("REV");
    expect(rev[11]).toHaveLength(17);
    expect(rev[12]?.[0]?.startsWith("E eu pus-me sobre a areia do mar e vi subir do mar")).toBe(true);
  });

  it("cada versículo do dia é exatamente o texto do arquivo", () => {
    for (const v of DAILY_VERSES) {
      expect(v.text).toBe(load(v.bookId)[v.chapter - 1]?.[v.verse - 1]?.trim());
    }
  });
});

// Calendário do ano litúrgico: datas calculadas (nunca digitadas) e leituras do dia.
import { BIBLE_CANON, getVerseCount } from "@/lib/bible-canon";

export type SeasonId = "advent" | "christmas" | "ordinary1" | "lent" | "holyweek" | "easter" | "ordinary2";
export type LiturgicalColor = "purple" | "white" | "green" | "red";

export interface Passage { bookId: string; chapter: number; startVerse?: number; endVerse?: number }

export const SEASON_INFO: Record<SeasonId, { name: string; short: string; color: LiturgicalColor; description: string }> = {
  advent: { name: "Advento", short: "Advento", color: "purple", description: "Quatro semanas de espera e preparação para o Natal." },
  christmas: { name: "Natal e Epifania", short: "Natal", color: "white", description: "Celebra o nascimento de Jesus e sua manifestação aos povos." },
  ordinary1: { name: "Tempo Comum", short: "Tempo Comum", color: "green", description: "Tempo de crescer na fé, lendo os livros em sequência." },
  lent: { name: "Quaresma", short: "Quaresma", color: "purple", description: "Tempo de oração e arrependimento no caminho até a Páscoa." },
  holyweek: { name: "Semana Santa", short: "Semana Santa", color: "red", description: "Acompanha os últimos dias de Jesus, da entrada em Jerusalém à ressurreição." },
  easter: { name: "Páscoa a Pentecostes", short: "Páscoa", color: "white", description: "Cinquenta dias para celebrar a ressurreição e a vinda do Espírito Santo." },
  ordinary2: { name: "Tempo Comum", short: "Tempo Comum", color: "green", description: "Tempo de crescer na fé, lendo os livros em sequência." },
};

// ---------- datas (dias inteiros em UTC, sem horário) ----------
const DAY = 86_400_000;
export const dayNum = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / DAY);
export const fromIso = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return dayNum(y, m, d); };
export const toIso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const dow = (n: number) => new Date(n * DAY).getUTCDay();
const yearOf = (n: number) => new Date(n * DAY).getUTCFullYear();

/** Páscoa no calendário gregoriano (algoritmo de Meeus/Jones/Butcher). */
export function easter(y: number): number {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return dayNum(y, month, day);
}
/** 1º domingo do Advento: 4º domingo antes de 25/12. */
export function adventStart(y: number): number {
  const xmas = dayNum(y, 12, 25);
  return xmas - (dow(xmas) || 7) - 21;
}
export function keyDates(y: number) {
  const e = easter(y);
  return { ashWednesday: e - 46, palmSunday: e - 7, goodFriday: e - 2, easter: e, ascension: e + 39, pentecost: e + 49, advent: adventStart(y) };
}

// ---------- leituras ----------
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const BOOK_BY_NAME = new Map(BIBLE_CANON.map((b) => [norm(b.name), b.id]));
export function parseReference(ref: string): Passage {
  const m = ref.match(/^(.+?) (\d+)(?::(\d+)-(\d+))?$/);
  if (!m) throw new Error(`Referência inválida: ${ref}`);
  const bookId = BOOK_BY_NAME.get(norm(m[1]));
  if (!bookId) throw new Error(`Livro desconhecido: ${m[1]}`);
  return { bookId, chapter: +m[2], ...(m[3] ? { startVerse: +m[3], endVerse: +m[4] } : {}) };
}
/** "Livro A a B" → um capítulo por item; senão, a referência como está. */
function list(src: string): Passage[] {
  return src.split(";").map((s) => s.trim()).flatMap((s) => {
    const r = s.match(/^(.+?) (\d+) a (\d+)$/);
    if (!r) return [parseReference(s)];
    return Array.from({ length: +r[3] - +r[2] + 1 }, (_, i) => parseReference(`${r[1]} ${+r[2] + i}`));
  });
}
const chaptersOf = (bookName: string) => {
  const id = BOOK_BY_NAME.get(norm(bookName))!;
  const n = BIBLE_CANON.find((b) => b.id === id)!.chapters.length;
  return Array.from({ length: n }, (_, i) => ({ bookId: id, chapter: i + 1 }));
};

export const READINGS = {
  advent: list("Isaías 2:1-5; Isaías 40:1-11; Jeremias 33:14-16; Salmos 25; Miquéias 4:1-5; Habacuque 2:1-4; Romanos 15:4-13; Isaías 11:1-10; Malaquias 3:1-4; Salmos 85; Zacarias 9:9-10; Marcos 1:1-8; 2 Pedro 3:8-15; Filipenses 1:3-11; Sofonias 3:14-20; Isaías 35; Isaías 61; Salmos 126; 1 Tessalonicenses 5:16-24; Tiago 5:7-11"),
  adventLate: list("Mateus 1:1-17; Mateus 1:18-25; Lucas 1:5-25; Lucas 1:26-38; Lucas 1:39-56; Lucas 1:57-80; Isaías 7:10-14; Miquéias 5:2-5"),
  christmas: list("Lucas 2:1-20; João 1:1-18; Isaías 9:2-7; Mateus 2:13-23; Lucas 2:21-40; Colossenses 1:15-20; Salmos 90; Filipenses 2:5-11; Hebreus 1; 1 João 1; Tito 2:11-14; Salmos 72; Mateus 2:1-12"),
  lent: list("Joel 2:12-17; Salmos 51; Isaías 58; Mateus 6:1-18; Mateus 4:1-11; Gênesis 3; Deuteronômio 8; Salmos 32; Tiago 1:12-27; Romanos 5; Hebreus 4; Lucas 9:18-36; Gênesis 12:1-9; Gênesis 22:1-19; Salmos 27; Mateus 5:1-16; Mateus 7; Marcos 8:27-38; João 4:1-42; Êxodo 3:1-15; Êxodo 12:1-14; Êxodo 20:1-21; Salmos 130; Lucas 13:1-9; Lucas 18:9-14; Lucas 15; Oséias 14; Ezequiel 36:22-32; Salmos 103; 2 Coríntios 5:11-21; Efésios 2:1-10; João 9; João 11:1-45; Jeremias 31:31-34; Ezequiel 37:1-14; Salmos 22; Isaías 53; João 12:1-11; Marcos 10:32-45"),
  holyweek: list("Mateus 21:1-11; Mateus 21:12-17; Mateus 22:34-46; Mateus 26:1-16; João 13:1-35; João 19; Mateus 27:57-66; João 20:1-18"),
  easter: [parseReference("João 20:1-18"), ...list("Mateus 28; João 21; 1 Coríntios 15; 1 Pedro 1 a 5; Colossenses 1 a 4; 1 João 1 a 5; Filipenses 1 a 4; Efésios 1 a 6; João 14 a 17; Apocalipse 1 a 5; Apocalipse 21 a 22; Atos 1; Salmos 47; Joel 2:21-32; Isaías 44:1-5; João 7:37-39; Romanos 8; 1 Coríntios 12 a 13; Gálatas 5; Números 11:16-30; Atos 2")],
  ordinary1: list("João 1 a 21; Provérbios 1 a 31; Eclesiastes 1 a 12"),
  ordinary2Tail: [
    ...list("Atos 1 a 28; Romanos 1 a 16; 1 Coríntios 1 a 16; 2 Coríntios 1 a 13; Gálatas 1 a 6; Efésios 1 a 6; Filipenses 1 a 4; Colossenses 1 a 4; 1 Tessalonicenses 1 a 5; 2 Tessalonicenses 1 a 3; 1 Timóteo 1 a 6; 2 Timóteo 1 a 4; Tito 1 a 3; Filemom 1"),
    ...chaptersOf("Salmos"),
  ],
};
export function yearGospel(pentecostYear: number) {
  const r = pentecostYear % 3;
  return r === 1 ? "Mateus" : r === 2 ? "Marcos" : "Lucas";
}

// ---------- segmentos ----------
export interface Segment { season: SeasonId; start: number; end: number /* inclusivo */ }

/** Tempos do ano civil y (o Natal de y-1 entra no início, o Advento de y no fim). */
function civilSegments(y: number): Segment[] {
  const k = keyDates(y);
  return [
    { season: "christmas", start: dayNum(y, 1, 1), end: dayNum(y, 1, 6) },
    { season: "ordinary1", start: dayNum(y, 1, 7), end: k.ashWednesday - 1 },
    { season: "lent", start: k.ashWednesday, end: k.palmSunday - 1 },
    { season: "holyweek", start: k.palmSunday, end: k.easter - 1 },
    { season: "easter", start: k.easter, end: k.pentecost },
    { season: "ordinary2", start: k.pentecost + 1, end: k.advent - 1 },
    { season: "advent", start: k.advent, end: dayNum(y, 12, 24) },
    { season: "christmas", start: dayNum(y, 12, 25), end: dayNum(y, 12, 31) },
  ];
}
/** Ano litúrgico que começa no Advento de `y` e vai até a véspera do Advento de y+1. */
export function liturgicalYearSegments(y: number): Segment[] {
  const next = civilSegments(y + 1);
  return [
    { season: "advent", start: adventStart(y), end: dayNum(y, 12, 24) },
    { season: "christmas", start: dayNum(y, 12, 25), end: dayNum(y + 1, 1, 6) },
    ...next.slice(1, 6),
  ];
}
/** Ano litúrgico (ano em que começou o Advento) de um dia. */
export function liturgicalYearOf(n: number) { const y = yearOf(n); return n >= adventStart(y) ? y : y - 1; }

export function seasonOf(n: number): Segment {
  return liturgicalYearSegments(liturgicalYearOf(n)).find((s) => n >= s.start && n <= s.end)!;
}

export function readingFor(n: number): Passage {
  const seg = seasonOf(n);
  const i = n - seg.start;
  const y = yearOf(n);
  switch (seg.season) {
    case "advent": {
      const dec17 = dayNum(y, 12, 17);
      return n >= dec17 ? READINGS.adventLate[n - dec17] : READINGS.advent[i];
    }
    case "christmas": return READINGS.christmas[i];
    case "ordinary1": return READINGS.ordinary1[i];
    case "lent": return READINGS.lent[i];
    case "holyweek": return READINGS.holyweek[i];
    case "easter": return READINGS.easter[i];
    case "ordinary2": {
      const g = chaptersOf(yearGospel(yearOf(seg.start)));
      const all = [...g, ...READINGS.ordinary2Tail];
      return all[i % all.length];
    }
  }
}

/** Cor do dia: Ramos, Sexta-feira Santa e Pentecostes em vermelho; resto da Semana Santa roxo. */
export function colorOf(n: number): LiturgicalColor {
  const k = keyDates(yearOf(n));
  if (n === k.palmSunday || n === k.goodFriday || n === k.pentecost) return "red";
  const s = seasonOf(n).season;
  if (s === "holyweek") return "purple";
  return SEASON_INFO[s].color;
}

const ORD = (w: number) => `${w}ª`;
export function weekLabel(n: number): string {
  const seg = seasonOf(n);
  const w = Math.floor((n - seg.start) / 7) + 1;
  switch (seg.season) {
    case "advent": return `${ORD(w)} semana do Advento`;
    case "christmas": return "Natal e Epifania";
    case "lent": return `${ORD(w)} semana da Quaresma`;
    case "holyweek": return "Semana Santa";
    case "easter": return n === seg.end ? "Pentecostes" : `${ORD(w)} semana da Páscoa`;
    default: return `${ORD(w)} semana do Tempo Comum`;
  }
}

export function nextImportantDate(n: number): { label: string; day: number } {
  const y = yearOf(n);
  const cands: { label: string; day: number }[] = [];
  for (const yy of [y, y + 1]) {
    const k = keyDates(yy);
    cands.push(
      { label: "Quarta-feira de Cinzas", day: k.ashWednesday }, { label: "Domingo de Ramos", day: k.palmSunday },
      { label: "Sexta-feira Santa", day: k.goodFriday }, { label: "Páscoa", day: k.easter },
      { label: "Ascensão", day: k.ascension }, { label: "Pentecostes", day: k.pentecost },
      { label: "1º domingo do Advento", day: k.advent }, { label: "Natal", day: dayNum(yy, 12, 25) },
      { label: "Epifania", day: dayNum(yy, 1, 6) },
    );
  }
  return cands.filter((c) => c.day > n).sort((a, b) => a.day - b.day)[0];
}

export function formatPassage(ps: Passage): string {
  const name = BIBLE_CANON.find((b) => b.id === ps.bookId)?.name ?? ps.bookId;
  return ps.startVerse ? `${name} ${ps.chapter}:${ps.startVerse}-${ps.endVerse}` : `${name} ${ps.chapter}`;
}
export function isValidPassage(ps: Passage): boolean {
  const vc = getVerseCount(ps.bookId, ps.chapter);
  if (!vc) return false;
  if (ps.startVerse == null) return true;
  return ps.startVerse >= 1 && ps.endVerse! >= ps.startVerse && ps.endVerse! <= vc;
}
/** Data de hoje (YYYY-MM-DD) no fuso da pessoa. */
export function todayInTz(tz = "America/Sao_Paulo", now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

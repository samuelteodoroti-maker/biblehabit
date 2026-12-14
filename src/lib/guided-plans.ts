// Planos guiados (ano litúrgico e Fundamentos): definição dos dias e cálculo de andamento.
// O progresso vem só dos dias marcados, e cada dia marcado é um registro de leitura comum.
import { FOUNDATION_PLANS } from "@/lib/foundations";
import {
  SEASON_INFO, liturgicalYearSegments, readingFor, toIso, type Passage, type SeasonId,
} from "@/lib/liturgical";

export interface GuidedDay { key: string; passage: Passage; label?: string; date?: string }
export interface GuidedPlanDef { key: string; cycle: string; title: string; days: GuidedDay[] }

/** Tempo do ano litúrgico `ly` (ano em que começou o Advento) ou o ano completo. */
export function liturgicalPlan(ly: number, season: SeasonId | "year"): GuidedPlanDef {
  const segs = liturgicalYearSegments(ly).filter((s) => season === "year" || s.season === season);
  const days: GuidedDay[] = [];
  for (const s of segs) {
    for (let n = s.start; n <= s.end; n += 1) {
      const iso = toIso(n);
      days.push({ key: iso, date: iso, passage: readingFor(n) });
    }
  }
  const title = season === "year" ? "Ano completo" : SEASON_INFO[season].name;
  return { key: `lit:${season}`, cycle: String(ly), title, days };
}

export function foundationPlan(id: string): GuidedPlanDef | null {
  const p = FOUNDATION_PLANS.find((x) => x.id === id);
  if (!p) return null;
  return {
    key: `fnd:${p.id}`, cycle: "", title: p.title,
    days: p.days.map((d, i) => ({ key: String(i + 1), passage: d.passage, ...(d.label ? { label: d.label } : {}) })),
  };
}

export interface GuidedProgress { done: number; total: number; percent: number; complete: boolean; next: GuidedDay | null }

export function guidedProgress(def: GuidedPlanDef, doneKeys: ReadonlySet<string>): GuidedProgress {
  const total = def.days.length;
  const done = def.days.filter((d) => doneKeys.has(d.key)).length;
  const next = def.days.find((d) => !doneKeys.has(d.key)) ?? null;
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0, complete: total > 0 && done >= total, next };
}

/** Leituras anteriores: dias de datas já passadas (antes de hoje) que ainda não foram marcados. */
export function pastUnread(def: GuidedPlanDef, doneKeys: ReadonlySet<string>, todayIso: string): GuidedDay[] {
  return def.days.filter((d) => d.date !== undefined && d.date < todayIso && !doneKeys.has(d.key));
}

/** Passagem no formato que o registro de leitura espera. */
export function passageToLog(p: Passage) {
  return [{
    book_id: p.bookId, start_chapter: p.chapter, end_chapter: p.chapter,
    start_verse: p.startVerse ?? null, end_verse: p.endVerse ?? null, is_full_chapter: p.startVerse == null,
  }];
}

// Todos os botões de leitura do app abrem o leitor interno; o YouVersion é opção secundária.
import type { Passage } from "@/lib/liturgical";

export const READER_LAST_KEY = "bible-habit:reader:last";

export function readerParams(p: Pick<Passage, "bookId" | "chapter">) {
  return { bookId: p.bookId, chapter: String(p.chapter) };
}

export function readLastPosition(): { bookId: string; chapter: number } | null {
  try {
    const raw = window.localStorage.getItem(READER_LAST_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { bookId?: unknown; chapter?: unknown };
    return typeof v.bookId === "string" && typeof v.chapter === "number" ? { bookId: v.bookId, chapter: v.chapter } : null;
  } catch {
    return null;
  }
}

export function saveLastPosition(bookId: string, chapter: number) {
  try { window.localStorage.setItem(READER_LAST_KEY, JSON.stringify({ bookId, chapter })); } catch { /* ignora */ }
}

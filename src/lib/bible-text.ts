// Texto bíblico Almeida 1911 (domínio público), um arquivo por livro em /public/bible.
// Carregado só quando a pessoa abre o livro; pode ser baixado para ler sem internet.
export const BIBLE_TEXT_LABEL = "Almeida 1911";
export const BIBLE_TEXT_CREDIT =
  "Bíblia Almeida, edição de 1911, em domínio público, com ortografia atualizada pelo projeto biblialivre.app.br";
export const BIBLE_CACHE = "bible-habit-bible";

export type BookText = string[][];
const memory = new Map<string, Promise<BookText>>();

export const bookUrl = (bookId: string) => `/bible/${bookId}.json`;

export function fetchBook(bookId: string): Promise<BookText> {
  const hit = memory.get(bookId);
  if (hit) return hit;
  const p = fetch(bookUrl(bookId)).then((r) => {
    if (!r.ok) throw new Error("Livro indisponível");
    return r.json() as Promise<BookText>;
  });
  memory.set(bookId, p);
  p.catch(() => memory.delete(bookId));
  return p;
}

export async function isBookDownloaded(bookId: string): Promise<boolean> {
  if (typeof caches === "undefined") return false;
  const c = await caches.open(BIBLE_CACHE);
  return Boolean(await c.match(bookUrl(bookId)));
}

export async function downloadBook(bookId: string): Promise<void> {
  const c = await caches.open(BIBLE_CACHE);
  await c.add(bookUrl(bookId));
}

export async function removeDownloadedBook(bookId: string): Promise<void> {
  const c = await caches.open(BIBLE_CACHE);
  await c.delete(bookUrl(bookId));
}

export interface SearchHit { bookId: string; chapter: number; verse: number; text: string }

/** Busca sem diferenciar acentos e maiúsculas. */
export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function searchBook(bookId: string, data: BookText, query: string, limit = 200): SearchHit[] {
  const q = normalize(query.trim());
  if (q.length < 2) return [];
  const out: SearchHit[] = [];
  data.forEach((verses, ci) => verses.forEach((text, vi) => {
    if (out.length < limit && normalize(text).includes(q)) out.push({ bookId, chapter: ci + 1, verse: vi + 1, text });
  }));
  return out;
}

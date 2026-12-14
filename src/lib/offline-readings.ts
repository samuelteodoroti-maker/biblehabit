// Leituras marcadas sem internet: ficam numa fila no aparelho e são enviadas depois.
// Cada item tem um código próprio (ref); o servidor ignora um código repetido, então não duplica.
export interface PendingReading { ref: string; userId: string; bookId: string; chapter: number; date: string }

const KEY = "bible-habit:pending-readings";

export function readQueue(): PendingReading[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as PendingReading[]) : [];
  } catch {
    return [];
  }
}
function writeQueue(list: PendingReading[]) {
  try { window.localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* sem armazenamento */ }
}

/** Acrescenta sem repetir o mesmo capítulo da mesma pessoa no mesmo dia. */
export function addToQueue(list: PendingReading[], item: PendingReading): PendingReading[] {
  const dup = list.some((x) => x.userId === item.userId && x.bookId === item.bookId && x.chapter === item.chapter && x.date === item.date);
  return dup ? list : [...list, item];
}

export function enqueueReading(item: PendingReading) { writeQueue(addToQueue(readQueue(), item)); }

type Sender = (item: PendingReading) => Promise<boolean>;

/** Envia a fila da pessoa; tira só o que o servidor confirmou. */
export async function flushQueue(userId: string, send: Sender): Promise<number> {
  const list = readQueue();
  let sent = 0;
  const keep: PendingReading[] = [];
  for (const item of list) {
    if (item.userId !== userId) { keep.push(item); continue; }
    let ok = false;
    try { ok = await send(item); } catch { ok = false; }
    if (ok) sent += 1; else keep.push(item);
  }
  writeQueue(keep);
  return sent;
}

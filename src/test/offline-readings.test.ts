import { beforeEach, describe, expect, it } from "vitest";
import { addToQueue, enqueueReading, flushQueue, readQueue, type PendingReading } from "@/lib/offline-readings";

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), clear: () => store.clear() } },
});

const item = (over: Partial<PendingReading> = {}): PendingReading => ({ ref: "r1", userId: "u1", bookId: "JHN", chapter: 3, date: "2026-12-13", ...over });

describe("leituras marcadas sem internet", () => {
  beforeEach(() => window.localStorage.clear());

  it("não guarda duas vezes o mesmo capítulo no mesmo dia", () => {
    expect(addToQueue([item()], item({ ref: "r2" }))).toHaveLength(1);
    expect(addToQueue([item()], item({ ref: "r2", chapter: 4 }))).toHaveLength(2);
  });

  it("tira da fila só o que foi enviado", async () => {
    enqueueReading(item());
    enqueueReading(item({ ref: "r2", chapter: 4 }));
    const sent = await flushQueue("u1", async (x) => x.chapter === 3);
    expect(sent).toBe(1);
    expect(readQueue().map((x) => x.ref)).toEqual(["r2"]);
  });

  it("não envia leituras de outra conta", async () => {
    enqueueReading(item({ userId: "u2" }));
    const sent = await flushQueue("u1", async () => true);
    expect(sent).toBe(0);
    expect(readQueue()).toHaveLength(1);
  });
});

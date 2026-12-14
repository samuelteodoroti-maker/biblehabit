// Planos curtos de "Fundamentos": leituras fixas, uma por dia.
import { parseReference, type Passage } from "@/lib/liturgical";

export interface FoundationPlan { id: string; title: string; days: { label?: string; passage: Passage }[] }

const mk = (id: string, title: string, items: [string | undefined, string][]): FoundationPlan => ({
  id, title, days: items.map(([label, ref]) => ({ label, passage: parseReference(ref) })),
});

export const FOUNDATION_PLANS: FoundationPlan[] = [
  mk("cinco-solas", "Cinco Solas", [
    ["Somente a Escritura", "2 Timóteo 3:10-17"], ["Somente a graça", "Efésios 2:1-10"], ["Somente a fé", "Romanos 3:21-31"],
    ["Somente Cristo", "1 Timóteo 2:1-7"], ["Glória somente a Deus", "Romanos 11:33-36"],
  ]),
  mk("palavra-e-espirito", "Palavra e Espírito", [
    [undefined, "João 14:15-31"], [undefined, "João 16:5-15"], [undefined, "Atos 2"], [undefined, "Romanos 8"],
    [undefined, "1 Coríntios 12"], [undefined, "1 Coríntios 14"], [undefined, "Gálatas 5:16-26"],
  ]),
  mk("batismo-e-vida-nova", "Batismo e vida nova", [
    [undefined, "Mateus 3"], [undefined, "Mateus 28:16-20"], [undefined, "Atos 8:26-40"], [undefined, "Romanos 6:1-14"], [undefined, "Colossenses 2:6-15"],
  ]),
];

/** Convite para "Cinco Solas": aparece em 27 de outubro (5 dias até o Dia da Reforma). */
export const isReformationInviteDay = (iso: string) => iso.slice(5) === "10-27";
export const isReformationDay = (iso: string) => iso.slice(5) === "10-31";

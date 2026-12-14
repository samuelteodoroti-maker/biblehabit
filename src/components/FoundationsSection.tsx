import { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { FOUNDATION_PLANS, isReformationInviteDay } from "@/lib/foundations";
import { formatPassage, todayInTz } from "@/lib/liturgical";
import { buildYouVersionContextUrl, getCurrentAppLocale } from "@/lib/youversion-utils";
import { cn } from "@/lib/utils";

export function FoundationsSection({ today = todayInTz() }: { today?: string }) {
  const [openId, setOpenId] = useState<string | null>(isReformationInviteDay(today) ? "cinco-solas" : null);
  const locale = getCurrentAppLocale();
  return (
    <section className="mb-8 space-y-3" aria-labelledby="fundamentos-title">
      <h2 id="fundamentos-title" className="font-serif text-[22px] leading-tight">Fundamentos</h2>
      {isReformationInviteDay(today) && (
        <p className="rounded-[var(--radius)] border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          Comece hoje o plano <span className="text-foreground">Cinco Solas</span>: ele termina em 31 de outubro, Dia da Reforma.
        </p>
      )}
      <ul className="divide-y divide-border rounded-[var(--radius)] border border-border bg-card">
        {FOUNDATION_PLANS.map((plan) => {
          const open = openId === plan.id;
          return (
            <li key={plan.id}>
              <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : plan.id)}
                className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{plan.title}</span>
                  <span className="block font-mono text-xs text-muted-foreground">{plan.days.length} dias</span>
                </span>
                <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden="true" />
              </button>
              {open && (
                <ol className="space-y-1 px-4 pb-4">
                  {plan.days.map((d, i) => (
                    <li key={i}>
                      <a href={buildYouVersionContextUrl({ appLocale: locale, bookId: d.passage.bookId, chapter: d.passage.chapter })}
                        target="_blank" rel="noopener noreferrer"
                        className="grid min-h-11 grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-2 text-sm">
                        <span className="font-mono text-xs text-muted-foreground">Dia {i + 1}</span>
                        <span className="min-w-0">
                          <span className="block truncate">{formatPassage(d.passage)}</span>
                          {d.label && <span className="block truncate text-xs text-muted-foreground">{d.label}</span>}
                        </span>
                        <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-label="Abrir a leitura" />
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

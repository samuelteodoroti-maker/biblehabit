import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { GuidedPlanPanel } from "@/components/GuidedPlanPanel";
import { useGuidedPlans } from "@/hooks/useGuidedPlans";
import { FOUNDATION_PLANS, isReformationInviteDay } from "@/lib/foundations";
import { foundationPlan, guidedProgress } from "@/lib/guided-plans";
import { todayInTz } from "@/lib/liturgical";
import { cn } from "@/lib/utils";

export function FoundationsSection({ today = todayInTz(), userId }: { today?: string; userId?: string | null }) {
  const [openId, setOpenId] = useState<string | null>(isReformationInviteDay(today) ? "cinco-solas" : null);
  const { find } = useGuidedPlans(userId);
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
          const def = foundationPlan(plan.id)!;
          const row = find(def);
          const prog = row ? guidedProgress(def, row.doneKeys) : null;
          const open = openId === plan.id;
          const status = !prog ? `${plan.days.length} dias` : prog.complete ? "concluído" : `${prog.done} de ${prog.total} dias`;
          return (
            <li key={plan.id}>
              <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : plan.id)}
                className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{plan.title}</span>
                  <span className="block font-mono text-xs text-muted-foreground">{status}</span>
                </span>
                <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden="true" />
              </button>
              {open && (
                <div className="px-4 pb-4">
                  <GuidedPlanPanel def={def} userId={userId} today={today} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

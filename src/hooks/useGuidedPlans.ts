import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { passageToLog, type GuidedDay, type GuidedPlanDef } from "@/lib/guided-plans";

export interface GuidedPlanRow {
  id: string; plan_key: string; cycle: string; total_days: number; status: string;
  started_at: string; completed_at: string | null; doneKeys: Set<string>;
}

/** Planos guiados da pessoa logada, com os dias já marcados. */
export function useGuidedPlans(userId: string | null | undefined) {
  const qc = useQueryClient();
  const key = ["guided-plans", userId ?? null];

  const query = useQuery({
    queryKey: key,
    enabled: !!userId,
    queryFn: async (): Promise<GuidedPlanRow[]> => {
      const [{ data: plans, error }, { data: days, error: e2 }] = await Promise.all([
        supabase.from("guided_plans").select("id, plan_key, cycle, total_days, status, started_at, completed_at").order("created_at", { ascending: false }),
        supabase.from("guided_plan_days").select("plan_id, day_key"),
      ]);
      if (error) throw error;
      if (e2) throw e2;
      return (plans ?? []).map((p) => ({
        ...p,
        doneKeys: new Set((days ?? []).filter((d) => d.plan_id === p.id).map((d) => d.day_key)),
      }));
    },
  });

  const find = (def: Pick<GuidedPlanDef, "key" | "cycle">) =>
    query.data?.find((p) => p.plan_key === def.key && p.cycle === def.cycle) ?? null;

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: ["reading-data", userId ?? null] });
  };

  const start = useMutation({
    mutationFn: async (def: GuidedPlanDef) => {
      if (!userId) throw new Error("Entre para começar o plano");
      const { error } = await supabase.from("guided_plans").insert({
        user_id: userId, plan_key: def.key, cycle: def.cycle, total_days: def.days.length,
      });
      if (error && error.code !== "23505") throw error;
    },
    onSuccess: invalidate,
  });

  const completeDay = useMutation({
    mutationFn: async ({ planId, day, readingDate }: { planId: string; day: GuidedDay; readingDate: string }) => {
      const { error } = await supabase.rpc("complete_guided_day", {
        p_plan_id: planId, p_day_key: day.key, p_reading_date: readingDate, p_chapters_count: 1,
        p_passages: passageToLog(day.passage),
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const restart = useMutation({
    mutationFn: async (planId: string) => {
      const { error } = await supabase.from("guided_plans").delete().eq("id", planId);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { plans: query.data ?? [], loading: query.isLoading, find, start, completeDay, restart };
}

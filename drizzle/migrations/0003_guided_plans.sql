CREATE TABLE public.guided_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_key text NOT NULL,
  cycle text NOT NULL DEFAULT '',
  total_days integer NOT NULL CHECK (total_days > 0 AND total_days <= 400),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed')),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, plan_key, cycle)
);
CREATE INDEX guided_plans_user_idx ON public.guided_plans (user_id, created_at DESC);
ALTER TABLE public.guided_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own guided plans select" ON public.guided_plans FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own guided plans insert" ON public.guided_plans FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own guided plans delete" ON public.guided_plans FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
GRANT SELECT, INSERT, DELETE ON public.guided_plans TO authenticated;
GRANT ALL ON public.guided_plans TO service_role;

CREATE TABLE public.guided_plan_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.guided_plans(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day_key text NOT NULL,
  reading_log_id uuid REFERENCES public.reading_logs(id) ON DELETE SET NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plan_id, day_key)
);
CREATE INDEX guided_plan_days_user_idx ON public.guided_plan_days (user_id);
CREATE INDEX guided_plan_days_log_idx ON public.guided_plan_days (reading_log_id);
ALTER TABLE public.guided_plan_days ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own guided days select" ON public.guided_plan_days FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
GRANT SELECT ON public.guided_plan_days TO authenticated;
GRANT ALL ON public.guided_plan_days TO service_role;

-- Marca um dia: cria o registro de leitura pelo caminho oficial e liga ao dia do plano.
CREATE OR REPLACE FUNCTION public.complete_guided_day(
  p_plan_id uuid, p_day_key text, p_reading_date date, p_chapters_count integer, p_passages jsonb
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_plan public.guided_plans%ROWTYPE;
  v_log uuid;
  v_done integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
  SELECT * INTO v_plan FROM public.guided_plans WHERE id = p_plan_id AND user_id = v_uid;
  IF NOT FOUND THEN RAISE EXCEPTION 'plan not found'; END IF;
  IF p_day_key IS NULL OR length(p_day_key) = 0 OR length(p_day_key) > 20 THEN RAISE EXCEPTION 'invalid day'; END IF;
  IF EXISTS (SELECT 1 FROM public.guided_plan_days WHERE plan_id = p_plan_id AND day_key = p_day_key) THEN
    SELECT reading_log_id INTO v_log FROM public.guided_plan_days WHERE plan_id = p_plan_id AND day_key = p_day_key;
    RETURN v_log;
  END IF;
  v_log := public.log_reading_atomic(v_uid, p_reading_date, GREATEST(COALESCE(p_chapters_count, 1), 1), NULL, NULL, NULL, p_passages);
  INSERT INTO public.guided_plan_days (plan_id, user_id, day_key, reading_log_id) VALUES (p_plan_id, v_uid, p_day_key, v_log);
  SELECT count(*) INTO v_done FROM public.guided_plan_days WHERE plan_id = p_plan_id;
  IF v_done >= v_plan.total_days AND v_plan.status <> 'completed' THEN
    UPDATE public.guided_plans SET status = 'completed', completed_at = now() WHERE id = p_plan_id;
  END IF;
  RETURN v_log;
END; $$;
REVOKE EXECUTE ON FUNCTION public.complete_guided_day(uuid, text, date, integer, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_guided_day(uuid, text, date, integer, jsonb) TO authenticated, service_role;

ALTER TABLE public.profiles ADD COLUMN show_liturgical_home boolean NOT NULL DEFAULT true;
GRANT UPDATE (show_liturgical_home) ON public.profiles TO authenticated;
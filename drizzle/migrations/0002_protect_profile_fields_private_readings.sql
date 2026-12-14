-- 1. Perfil: colunas protegidas
REVOKE INSERT, UPDATE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (name, avatar_url, youversion_link, timezone, updated_at) ON public.profiles TO authenticated;
GRANT INSERT (id, name, email, avatar_url, youversion_link, timezone) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_user_status(_user_id uuid, _status text, _reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF _status NOT IN ('active','suspended') THEN
    RAISE EXCEPTION 'invalid status';
  END IF;
  UPDATE public.profiles
     SET status = _status,
         suspension_reason = CASE WHEN _status = 'suspended' THEN _reason ELSE NULL END
   WHERE id = _user_id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_user_status(uuid, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_status(uuid, text, text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.calculate_user_streak(uuid) FROM public, anon, authenticated;

-- 2. Leituras privadas
ALTER TABLE public.reading_logs ADD COLUMN IF NOT EXISTS share_notes boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "Group members can view co-member reading logs" ON public.reading_logs;
DROP POLICY IF EXISTS "Group members can view co-member reading passages" ON public.reading_passages;
DROP POLICY IF EXISTS "Group members can view co-member passages" ON public.reading_passages;

CREATE OR REPLACE FUNCTION public.shares_group_with_log_owner(_log_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.reading_logs rl
    JOIN public.group_members gm2 ON gm2.user_id = rl.user_id
    JOIN public.group_members gm1 ON gm1.group_id = gm2.group_id
    WHERE rl.id = _log_id AND gm1.user_id = auth.uid()
  ) OR EXISTS (SELECT 1 FROM public.reading_logs rl WHERE rl.id = _log_id AND rl.user_id = auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.shares_group_with_log_owner(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.shares_group_with_log_owner(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "View reactions on visible logs" ON public.reactions;
CREATE POLICY "View reactions on visible logs" ON public.reactions FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR public.shares_group_with_log_owner(log_id));

CREATE OR REPLACE FUNCTION public.get_group_activity(_group_id uuid, _limit integer DEFAULT 50)
RETURNS TABLE(id uuid, user_id uuid, created_at timestamptz, reading_date date, chapters_count integer, notes text, plan_title text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_group_member(_group_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  RETURN QUERY
  SELECT rl.id, rl.user_id, rl.created_at, rl.reading_date, rl.chapters_count,
         CASE WHEN rl.share_notes THEN rl.notes ELSE NULL END,
         rp.title
  FROM public.reading_logs rl
  JOIN public.group_members gm ON gm.user_id = rl.user_id AND gm.group_id = _group_id
  LEFT JOIN public.reading_plans rp ON rp.id = rl.plan_id
  ORDER BY rl.created_at DESC
  LIMIT LEAST(GREATEST(COALESCE(_limit, 50), 1), 100);
END; $$;
REVOKE EXECUTE ON FUNCTION public.get_group_activity(uuid, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_group_activity(uuid, integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_group_weekly_ranking(_group_id uuid, _week_start date)
RETURNS TABLE(user_id uuid, chapters integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_group_member(_group_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  RETURN QUERY
  SELECT gm.user_id, COALESCE(SUM(rl.chapters_count), 0)::int
  FROM public.group_members gm
  LEFT JOIN public.reading_logs rl ON rl.user_id = gm.user_id AND rl.reading_date >= _week_start
  WHERE gm.group_id = _group_id
  GROUP BY gm.user_id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.get_group_weekly_ranking(uuid, date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_group_weekly_ranking(uuid, date) TO authenticated, service_role;
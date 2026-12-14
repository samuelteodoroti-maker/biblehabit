ALTER TABLE public.reading_logs ADD COLUMN client_ref uuid;
CREATE UNIQUE INDEX reading_logs_user_client_ref_key ON public.reading_logs (user_id, client_ref) WHERE client_ref IS NOT NULL;

CREATE OR REPLACE FUNCTION public.log_reading_once(
  p_client_ref uuid, p_reading_date date, p_chapters_count integer, p_passages jsonb
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_log uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
  IF p_client_ref IS NULL THEN RAISE EXCEPTION 'missing client ref'; END IF;
  SELECT id INTO v_log FROM public.reading_logs WHERE user_id = v_uid AND client_ref = p_client_ref;
  IF FOUND THEN RETURN v_log; END IF;
  v_log := public.log_reading_atomic(v_uid, p_reading_date, GREATEST(COALESCE(p_chapters_count, 1), 1), NULL, NULL, NULL, p_passages);
  UPDATE public.reading_logs SET client_ref = p_client_ref WHERE id = v_log;
  RETURN v_log;
END; $$;
REVOKE EXECUTE ON FUNCTION public.log_reading_once(uuid, date, integer, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.log_reading_once(uuid, date, integer, jsonb) TO authenticated, service_role;
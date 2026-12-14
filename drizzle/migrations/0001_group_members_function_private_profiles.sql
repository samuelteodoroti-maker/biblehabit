CREATE OR REPLACE FUNCTION public.get_group_members(_group_id uuid)
RETURNS TABLE(id uuid, name text, avatar_url text, current_streak integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_group_member(_group_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  RETURN QUERY
  SELECT p.id, p.name, p.avatar_url, p.current_streak
  FROM public.group_members gm JOIN public.profiles p ON p.id = gm.user_id
  WHERE gm.group_id = _group_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.get_group_members(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_group_members(uuid) TO authenticated, service_role;
DROP POLICY IF EXISTS "Group co-members can view profile" ON public.profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
-- Lia's memory of each learner: one small note per learner, written after a call
-- and read before the next. Additive: no existing table or row is changed.
-- Apply after 003. If 003 is ever applied again, apply this file again after it,
-- because 003 redefines the export and delete functions without the memory table.
BEGIN;
CREATE TABLE IF NOT EXISTS public.coach_memory (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  memory jsonb NOT NULL CHECK (jsonb_typeof(memory) = 'object' AND octet_length(memory::text) <= 3000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.coach_memory ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS coach_memory_own ON public.coach_memory;
CREATE POLICY coach_memory_own ON public.coach_memory FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.coach_memory FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coach_memory TO authenticated;

CREATE OR REPLACE FUNCTION public.export_user_data(target_user_id uuid)
RETURNS json AS $$
BEGIN
  IF auth.uid() IS NULL OR target_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  RETURN json_build_object(
    'profile', (SELECT row_to_json(p) FROM public.profiles p WHERE p.id = target_user_id),
    'progress', (SELECT json_agg(row_to_json(up)) FROM public.user_progress up WHERE up.user_id = target_user_id),
    'sessions', (SELECT json_agg(row_to_json(ps)) FROM public.practice_sessions ps WHERE ps.user_id = target_user_id),
    'vocabulary', (SELECT json_agg(row_to_json(uv)) FROM public.user_vocabulary uv WHERE uv.user_id = target_user_id),
    'streaks', (SELECT row_to_json(s) FROM public.streaks s WHERE s.user_id = target_user_id),
    'coach_profile', (SELECT row_to_json(cp) FROM public.coach_profiles cp WHERE cp.user_id = target_user_id),
    'coach_sessions', (SELECT json_agg(row_to_json(cs)) FROM public.coach_sessions cs WHERE cs.user_id = target_user_id),
    'coach_memory', (SELECT row_to_json(cm) FROM public.coach_memory cm WHERE cm.user_id = target_user_id),
    'exported_at', NOW()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- ═══ GDPR: ACCOUNT DELETION ═══
CREATE OR REPLACE FUNCTION public.delete_user_data(target_user_id uuid)
RETURNS boolean AS $$
BEGIN
  IF auth.uid() IS NULL OR target_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.coach_memory WHERE user_id = target_user_id;
  DELETE FROM public.coach_sessions WHERE user_id = target_user_id;
  DELETE FROM public.coach_profiles WHERE user_id = target_user_id;
  DELETE FROM public.user_vocabulary WHERE user_id = target_user_id;
  DELETE FROM public.practice_sessions WHERE user_id = target_user_id;
  DELETE FROM public.user_progress WHERE user_id = target_user_id;
  DELETE FROM public.streaks WHERE user_id = target_user_id;
  DELETE FROM public.achievements WHERE user_id = target_user_id;
  DELETE FROM public.profiles WHERE id = target_user_id;
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';


REVOKE ALL ON FUNCTION public.export_user_data(uuid), public.delete_user_data(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.export_user_data(uuid), public.delete_user_data(uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;

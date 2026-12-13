-- Lets a signed-in learner delete their own account from inside the app, which
-- both app stores require. Removing the account removes everything that belongs
-- to it: every learner table references the account with ON DELETE CASCADE.
-- Additive: no table or existing function is changed. Apply after 004.
BEGIN;
CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  -- Only ever the caller's own account: the id comes from their sign-in, never
  -- from an argument.
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501'; END IF;
  DELETE FROM auth.users WHERE id = auth.uid();
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;

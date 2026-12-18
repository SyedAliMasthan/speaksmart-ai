-- Lets a call be saved under any call topic, not only the first six.
-- 003 fixed the list of topics inside the database, so every topic added since
-- (shopping, schoolday, hobby and the rest) was refused. The API works around
-- that by saving such a call as 'daily' and keeping the real topic in the
-- profile. After this runs, the database accepts any short lower-case id, and
-- a new topic never needs a database change again.
-- Safe to run more than once. Existing rows are not changed. Apply after 005.
-- The API's workaround can stay: it works before and after this migration.
BEGIN;
ALTER TABLE public.coach_sessions DROP CONSTRAINT IF EXISTS coach_sessions_scenario_id_check;
ALTER TABLE public.coach_sessions ADD CONSTRAINT coach_sessions_scenario_id_check
  CHECK (scenario_id ~ '^[a-z][a-z0-9-]{1,39}$');
NOTIFY pgrst, 'reload schema';
COMMIT;

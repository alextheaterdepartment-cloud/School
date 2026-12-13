-- Run once in the Supabase SQL Editor.
-- Existing announcements without created_at start their 30-day period when this runs.

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

ALTER TABLE public.announcements
  ADD COLUMN IF NOT EXISTS created_at timestamptz;

UPDATE public.announcements
SET created_at = now()
WHERE created_at IS NULL;

ALTER TABLE public.announcements
  ALTER COLUMN created_at SET DEFAULT now(),
  ALTER COLUMN created_at SET NOT NULL;

SELECT cron.unschedule(jobid)
FROM cron.job
WHERE jobname = 'delete-expired-announcements';

SELECT cron.schedule(
  'delete-expired-announcements',
  '0 3 * * *',
  $job$
    DELETE FROM public.announcements
    WHERE created_at < now() - interval '30 days';
  $job$
);

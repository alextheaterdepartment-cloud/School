-- Run once in the Supabase SQL Editor.
-- Announcements are readable by the public but editable through the admin server routes only.

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.announcements TO anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.announcements TO service_role;

CREATE POLICY "Public can read announcements"
  ON public.announcements
  FOR SELECT
  TO anon
  USING (true);

DO $$
DECLARE
  announcements_sequence text;
BEGIN
  announcements_sequence := pg_get_serial_sequence('public.announcements', 'id');
  IF announcements_sequence IS NOT NULL THEN
    EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO service_role', announcements_sequence);
  END IF;
END
$$;

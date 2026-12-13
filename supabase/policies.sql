-- Run once in the Supabase SQL Editor.
-- These policies intentionally allow unauthenticated visitors to change site settings.

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO anon;

CREATE POLICY "Public can read site settings"
  ON public.site_settings
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Public can insert site settings"
  ON public.site_settings
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Public can update site settings"
  ON public.site_settings
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

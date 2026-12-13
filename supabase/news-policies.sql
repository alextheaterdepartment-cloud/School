-- Run once in the Supabase SQL Editor.
-- These policies intentionally allow unauthenticated visitors to add and edit news.

ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON TABLE public.news TO anon;

CREATE POLICY "Public can read news"
  ON public.news
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Public can insert news"
  ON public.news
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Public can update news"
  ON public.news
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Run once in the Supabase SQL Editor.
-- Grants the server-only service_role the privileges required for admin deletion.
-- Does not grant DELETE to the public anon role.

GRANT SELECT, DELETE ON TABLE public.news TO service_role;

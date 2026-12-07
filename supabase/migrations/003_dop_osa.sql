-- Run this in Supabase SQL Editor. Stores OSA replies for /claras-dop.
-- Safe to re-run: every statement is idempotent.
--
-- One row per submitted reply. "names" is free text exactly as the guest typed
-- it ("Mormor, Morfar och Kalle"), because the form is deliberately one field.

CREATE TABLE IF NOT EXISTS dop_osa (
  id BIGSERIAL PRIMARY KEY,
  names TEXT NOT NULL CHECK (char_length(names) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS on with no policies: only the service key (our API route) can touch it.
ALTER TABLE dop_osa ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.dop_osa TO service_role;
GRANT USAGE, SELECT ON SEQUENCE dop_osa_id_seq TO service_role;
REVOKE ALL ON public.dop_osa FROM anon, authenticated;

-- To see who is coming:
--   SELECT names, created_at FROM dop_osa ORDER BY created_at;

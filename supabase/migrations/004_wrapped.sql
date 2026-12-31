-- Run this in Supabase SQL Editor. Stores guesses for /wrapped.
-- Safe to re-run: every statement is idempotent.
--
-- One row per finished player. The id is a random UUID made on the phone, so a
-- retry after a lost response cannot create a second row. No score is stored:
-- it is counted from the guesses on every read, so fixing the facit fixes
-- everyone's score.

CREATE TABLE IF NOT EXISTS wrapped_players (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 24),
  guesses JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS on with no policies: only the service key (our API route) can touch it.
ALTER TABLE wrapped_players ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.wrapped_players FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.wrapped_players TO service_role;

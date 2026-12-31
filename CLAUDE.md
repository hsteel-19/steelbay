# steelbay.io

Henrik Ståhle's personal site — a portfolio and home for the things he builds.
One Next.js app, one repo, one Vercel project. Each "project" on the site is a
**route, not a separate codebase**.

**Start every session by reading `BACKLOG.md`.** It is the prioritized source of
truth for what to work on, with stable ticket IDs (`SB-n`).

## Structure

```
apps/web/              — the site (Next.js App Router → Vercel)
  app/
    page.tsx           — landing page
    music/             — DJ mixes, public
    vibe-check/        — mood dashboard, gated
    unlock/            — six-digit code entry
    api/unlock/        — verifies the code, sets the cookie
  components/          — dashboard UI, mix player
  content/mixes/       — precomputed waveform peaks (JSON)
  lib/                 — supabase clients, auth helpers
  scripts/add-mix.sh   — encode + waveform + cover + upload, one command
  middleware.ts        — gates /vibe-check
scripts/               — automation, run by GitHub Actions
  sync-fireflies.ts    — weekdays: fetch transcript, parse, upsert
  weekly-summary.ts    — Sundays: weekly + monthly AI analysis
supabase/migrations/   — database schema
transcripts/           — raw exported transcripts (reference/backup)
.github/workflows/     — cron jobs
BACKLOG.md             — epics and tickets
```

## Tech stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind
- **Database**: Supabase (PostgreSQL), project "Henriks daily vibe check", EU region
- **Hosting**: Vercel. Canonical domain is `www.steelbay.io` (apex 308-redirects to www).
  Domain registered at GoDaddy, DNS → `cname.vercel-dns.com`
- **Automation**: GitHub Actions cron
- **AI**: Claude API for parsing transcripts and generating summaries
- **Source**: Fireflies API (GraphQL), account henrik.stahle@stardustconsulting.se
- **Repo**: `github.com/hsteel-19/steelbay` (renamed from `vibe-check`, Aug 2026)

## Access control

`/vibe-check` is private. `middleware.ts` checks for a cookie holding
`VIBE_CHECK_SECRET`; without it, requests redirect to `/unlock`, where the
six-digit `VIBE_CHECK_CODE` is entered. The cookie holds the secret, never the
code, and is httpOnly + Secure + SameSite=lax, 30 days.

- **Fails closed** — returns 503 rather than serving the dashboard if either env
  var is missing. A 503 on `/vibe-check` almost always means the running deploy
  was built before the env vars were saved.
- Vercel bakes env vars into Edge Middleware **at build time**. After changing
  them, redeploy with **build cache disabled**, or the middleware keeps the old values.
- Rotating `VIBE_CHECK_SECRET` logs out every device.

## Vibe Check (the product)

Henrik records a short Fireflies reflection each weekday, rated green/yellow/red.

- **Trigger phrase**: "Daily Vibe Check" + rating (grön/gul/röd)
- Sync searches Fireflies for short (<10 min) solo recordings containing "vibe check"
- Rating spoken as "grön/grön plupp", "gul", "röd" — Claude extracts it
- A weekday with no transcript is stored explicitly as `gray`, not left absent
- Weekends are not tracked, by design

**Tables**: `vibe_checks` (date, rating, raw_transcript, reflection_summary,
fireflies_id), `weekly_summaries`, `monthly_summaries`.

**Dashboard**: heatmap calendar (weekdays only), day modal with the full
reflection, monthly chart, monthly AI summary, and seasonal trends that get more
useful as history accumulates.

## Music (/music)

Mixes Henrik records when he DJs, as Hempi. Public, no gate.

- **Source of truth is the WAV**, and it stays on his Mac. Only a 128k AAC copy
  is uploaded — a two-hour mix is ~1.2GB as WAV and ~115MB as AAC, and the page
  streams it whole.
- `afconvert` writes the `moov` atom at the front, so the file seeks before it
  has finished downloading. Supabase serves `206 Partial Content`, which is what
  makes scrubbing work at all. Do not switch to a format or host that loses either.
- **Waveforms are precomputed** from the master by `scripts/mix-peaks.mjs` into
  480 quantised peaks (~1.5KB of JSON). The browser never decodes audio to draw them.
  The stored peaks are raw; `MixPlayer` curves them at draw time, because a mastered
  mix is compressed flat and renders as a solid block otherwise.
- Storage lives in the public Supabase bucket `mixes`. **The project's upload size
  limit was raised from the 50MB default to 2GB** (Project Settings → Storage) —
  without that, uploads fail with a 413 on both the standard and resumable endpoints.
- **Featured mixes are hand-picked**, listed by slug in `FEATURED` in `lib/mixes.ts`,
  in display order. They are not derived from date or length. A featured mix appears
  once, at the top, and is filtered out of the list below — the player tracks the
  playing mix by slug, so two rows sharing one would both light up as playing.
- Row numbers are derived from recording date (oldest = 01), never written by hand,
  so regrouping or featuring a mix does not renumber anything.
- **Counters live in `mix_stats`** (likes + plays, one row per mix), read and
  written only by `/api/mixes/{stats,likes,plays}` with the service key.
  `bump_mix_like()` / `bump_mix_play()` each move a counter in a single statement,
  so simultaneous hits cannot lose a count.
- **Hearts are two different facts.** Whether *you* liked a mix is `localStorage`,
  per device — there are no accounts. *How many* people did is the global count.
  The like moves optimistically and rolls back if the write is refused.
- **A play is one press of play**, counted once per mix per page session — pausing
  and resuming is not a second listen. The write is fire-and-forget so it can never
  delay playback, and the number shown comes from the next page load.
- If `002_mix_stats.sql` has not been run, every endpoint answers `enabled: false`,
  no counts render and the heart falls back to a per-device toggle. Nothing errors,
  and no redeploy is needed once the migration runs.
- The **Pics gallery** (`lib/photos.ts`, `public/live/`) is a gallery wall: three
  hanging sizes picked by eye per photo, every aspect ratio left intact, all aligned
  to a common bottom edge — that shared baseline is what makes mismatched frames
  read as hung rather than scattered. The library mixes 9:16 gig posters with 3:2
  photographs, so a square crop cut the venue and date off the posters. Add one with
  `./scripts/add-photo.sh <slug> <photo.jpg>`.
- **Genres are Henrik's own labels**, in `lib/mixes.ts`. Not derived from audio.
- **Tracks live in the same list as mixes.** A produced track is a row with
  `kind: 'track'` and, if it is a collaboration, `artist` (defaults to Hempi).
  It goes through `add-mix.sh` like a mix; peaks accept 16- and 24-bit WAVs.
- Adding a mix: `cd apps/web && ./scripts/add-mix.sh <slug> <master.wav> <cover.png>`,
  then paste the printed row into `lib/mixes.ts`.

## Claras dop (/claras-dop)

Invitation to Clara's baptism (Sat 23 Jan 2027, Gustav Adolfskyrkan). Public but
`noindex`, mobile first, its own playful styling scoped to `.dop` (not the Swiss
site design). Photo in `public/claras-dop/`.

- **OSA replies live in the same Supabase project as Vibe Check**, in table
  `dop_osa` (`003_dop_osa.sql`). One free-text `names` field per reply, written
  only by `/api/claras-dop/osa` with the service key. RLS on, no policies.
- There is no admin view. When Henrik asks how the OSA looks, query
  `dop_osa` with the service key from `apps/web/.env.local` and summarise.
- The browser remembers a sent reply in `localStorage` (`claras-dop-osa`).

## Wrapped (/wrapped)

New Year's Eve 2026 party game: 11 songs, 12 guests, guess whose top 1 each song
is. Public but `noindex`, mobile first, styling scoped to `.wr`.

- **The facit is the env var `WRAPPED_ANSWERS`, never code**, because the repo is
  public. The API only returns it to a player who has submitted.
- Songs and the name buttons are in `lib/wrapped.ts`. All 12 names must be placed,
  once each and max two per song, checked again on the server.
- Finished players live in `wrapped_players` (`004_wrapped.sql`). Scores are counted
  on read, so correcting the facit corrects everyone.
- `npm run dev` keeps players in memory. `WRAPPED_STORE=supabase` uses the real table.
- Progress is in `localStorage` (`wrapped-2026`), so a reload does not lose guesses.

## Automation schedule

- **Weekdays 22:00 CET** — `sync-fireflies.ts`, plus a 7-day catch-up every run
- **Sunday 21:00 CET** — `weekly-summary.ts`, triggers monthly if the month ended
- Each daily run commits `.github/heartbeat/last-run.txt`. **This is load-bearing:**
  GitHub auto-disables scheduled workflows after 60 days without repo activity, and
  it already happened once (Aug 2026, silently, for two days). Do not remove it.

## Environment variables

```
ANTHROPIC_API_KEY      SUPABASE_URL           SUPABASE_SERVICE_KEY
FIREFLIES_API_KEY      VIBE_CHECK_CODE        VIBE_CHECK_SECRET
WRAPPED_ANSWERS
```

`NEXT_PUBLIC_SUPABASE_*` still exist in Vercel but are **unused** — all reads are
server-side via the service key. Removing them is SB-37.

## Conventions and key decisions

- **All Supabase reads happen server-side.** Do not add a client-side Supabase
  query without first dropping the `USING (true)` public-read RLS policy (SB-11) —
  otherwise the anon key ships to the browser and every reflection becomes public.
- GitHub Actions over Vercel Cron — free tier, flexible scheduling, logs in GitHub.
- Gray days are explicit, not absent.
- Update `BACKLOG.md` when a ticket ships: tick the box, add `done YYYY-MM-DD · <sha>`.
- **Verify before claiming done.** The gate was confirmed with real HTTP checks
  against production, not by assuming a green deploy meant working.

# StrategyLab — Claude Code Instructions

## What this project is

Clean-room MBA negotiation simulation inspired by classic prisoner's
dilemma research. Built because the user's B-school can't afford the
Harvard Business Publishing licensed version. NOT a copy — uses public-domain
game theory (Axelrod's tournament, Tit-for-Tat, etc.).

**Branding:** Internal name "StrategyLab". User-facing name comes from
`src/config/branding.ts` (single config file, change one line).

## Reference docs

When you need detailed context on any of these topics, read the
corresponding file before making decisions:

- `docs/PROJECT_CONTEXT.md` — architecture decisions, build phases,
  cost projections, IP boundaries
- `docs/DESIGN_SYSTEM.md` — colors, typography, spacing, motion,
  voice, the editorial visual direction
- `docs/GAME_SPEC.md` — the 8 strategies, payoff matrix, Practice
  Mode flow, scenario presets, scoring modes
- `docs/PHASE_1_SETUP.md` — Supabase setup runbook (Phase 1 complete;
  reference only if anything needs reconfiguring)

Don't infer from CLAUDE.md alone when a detailed spec exists. The docs
in `docs/` are the source of truth for their respective areas.

## Stack

- Next.js 15 (App Router) + TypeScript (strict mode)
- Supabase: Postgres + Auth + optional Realtime
- Tailwind CSS 4 + shadcn/ui components
- Vercel hosting (Hobby tier initially)
- Anthropic API for analysis features (Phases 5-8)

## Architecture decisions (locked in)

1. **Invite-only auth.** No public signup. Admin-only "dev quick-add"
   tool gated behind `ENABLE_DEV_TOOLS` env var.
2. **Both pooled AND pairwise scoring.** Instructor toggles per session.
3. **HTTP polling, not Realtime, for core game loop.** Realtime is only
   used for bonus-round chat. This is intentional for scaling — see
   `docs/scaling.md`.
4. **All game state in Postgres.** No in-memory server state. Vercel
   functions stay stateless.
5. **Server-authoritative time.** Round deadlines stored as `deadline_at`
   timestamps; clients never trust their own clocks.
6. **Idempotent move submission.** Double-clicking doesn't double-record.

## Build phases

- Phase 1 ✓ — Schema + RLS + auth scaffold
- Phase 2 — Practice Mode (8 bot strategies, single-player game loop)
- Phase 3 — Play Mode (4-player groups, synchronized rounds, scoring engine)
- Phase 4 — Instructor console (live monitoring, post-session analytics)
- Phase 5 — Student debriefs via Claude API (Haiku batch)
- Phase 6 — Instructor class reports
- Phase 7 — Practice Mode coaching
- Phase 8 — LLM-driven opponents (experimental)
- Phase 9 — Hardening, docs, handoff

## Conventions

### File organization

```
src/
  app/                  # Next.js App Router
    (admin)/            # admin route group
    (instructor)/       # instructor route group
    (student)/          # student route group
    api/                # route handlers
    auth/               # auth callbacks
  components/
    ui/                 # shadcn primitives
    game/               # game-specific components
    layout/             # layout components
  lib/
    supabase/           # Supabase clients
    strategies/         # bot strategy implementations
    scoring/            # pooled & pairwise scoring engines
    types/              # shared TypeScript types
  config/
    branding.ts         # all user-facing branding
    game.ts             # default game parameters
supabase/
  migrations/           # numbered SQL migrations
```

### TypeScript

- Strict mode ON. No `any` without comment justification.
- Use `type` for unions, `interface` for object shapes that may be extended.
- Database types are generated from Supabase schema —
  see `npm run gen:types`.

### Database

- All schema changes go through numbered migrations
  (`0001_*.sql`, `0002_*.sql`, etc.)
- RLS is mandatory on all tables. New tables require RLS policies in
  the same migration.
- Use Postgres functions for complex queries that benefit from being
  closer to data (e.g. scoring computation).

### Testing

- Bot strategies: unit tests with deterministic move sequences
  (`src/lib/strategies/*.test.ts`)
- Scoring engines: unit tests covering both pooled and pairwise modes
- API routes: integration tests using Supabase test client

### Commits

- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`
- One logical change per commit
- Reference phase in commit body: `Phase 2: ...`

## What to ask before changing

Before making any of these changes, ask the user first:

- Adding new dependencies (especially anything with security or
  licensing implications)
- Changing the auth model (the invite-only decision is locked)
- Changing the game rules (payoff matrix defaults, scoring modes,
  round timing)
- Removing the dev quick-add tool (it's gated by env var, not removed)
- Anything that touches RLS policies
- Anything that creates a non-additive schema change (column rename,
  type change, drop)

## What NOT to do

- Don't reference Wheeler, HBP, or "Negotiator's Dilemma" anywhere in
  code, comments, or UI. This is a clean-room build inspired by
  Axelrod and Rapoport.
- Don't reuse copied scenarios from HBP (political campaign, hikers,
  condo neighbors). The instructor writes their own.
- Don't introduce Realtime dependencies for core game loop. Polling
  was chosen for scaling reasons.
- Don't add in-memory server state. It breaks horizontal scaling.

## Useful commands

```bash
npm run dev              # local dev server on :3000
npm run build            # production build
npm run lint             # ESLint
npm run typecheck        # tsc --noEmit
npm run test             # unit tests
npm run gen:types        # regenerate TS types from Supabase schema
supabase db reset        # nuke local DB and re-run all migrations
```

## Environment variables

See `.env.local.example` for the full list. Critical:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — never commit, server-only
- `ENABLE_DEV_TOOLS` — set to `false` in production
- `ANTHROPIC_API_KEY` — for Phases 5+

## Deployment

- Vercel auto-deploys on push to `main`
- Preview deploys on every PR
- Production env vars set in Vercel dashboard (not in code)
- Supabase migrations run manually via dashboard or `supabase db push`
  before deploying app changes that depend on them

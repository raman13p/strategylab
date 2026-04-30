# StrategyLab — Project Context & Decisions Summary

This document captures all decisions made and architecture established for
the StrategyLab project. Upload this to Claude Project knowledge so all
future conversations have full context without re-explaining.

---

## Project goal

Build a clean-room replica of an MBA negotiation simulation (inspired by
Harvard Business Publishing's "Strategy Simulation: The Negotiator's
Dilemma" by Michael Wheeler) for use at an Indian MBA institution that
cannot afford the licensing fees.

The replica uses public-domain game theory (Axelrod's tournament,
Rapoport's strategies). It does NOT copy any HBP text, scenarios, UI,
or branding.

## User context

- Raman: developer/consultant background, MBA student
- Past work: BEL, Nivi Solutions, independent consulting
- Currently working through NLP/ML curriculum (transformers, language models)
- Comfortable with: Next.js, Supabase, Python, ML tooling
- Building this part-time

## Stack chosen

- **Frontend/backend:** Next.js 15 (App Router) + TypeScript strict mode
- **Database:** Supabase Postgres (Mumbai region)
- **Auth:** Supabase Auth, magic-link only, invite-only (no public signup)
- **Realtime transport:** HTTP polling (NOT Supabase Realtime) for core
  game loop — chosen for scaling. Realtime only used for bonus-round chat.
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Hosting:** Vercel (Hobby free tier initially)
- **LLM:** Anthropic API (Haiku 4.5 for most calls, Sonnet 4.6 for heavier
  analysis) — used in Phases 5+

## Core architectural decisions (LOCKED IN)

### 1. Invite-only auth + dev quick-add tool
Public signup is disabled. Instructors are seeded manually. Students
arrive via magic-link invitations. Admin-only "dev quick-add" page
(at `/admin/dev-tools`) allows pasting bulk emails for fast prototyping.
Gated behind `ENABLE_DEV_TOOLS=true` env var; turn off in production.

### 2. Both pooled AND pairwise scoring
Instructor toggles per session.
- **Pooled:** your payoff = function of cooperators among the other 3
  in your group. Surfaces free-rider dynamics.
- **Pairwise:** 4-player game = 6 simultaneous 2-player payoff
  calculations. Closer to Wheeler's original.

### 3. Polling architecture, not Realtime
Clients poll `/api/sessions/:id/state` every 1.5 seconds during a round.
This was a scaling decision — Supabase Realtime free tier has 200
concurrent connection limit. Polling scales to 1000+ users on the same
plan with no architectural changes.

### 4. Server-authoritative time
Round deadlines stored as `deadline_at` timestamps in DB. Clients never
trust their own clocks. Eliminates a class of cheating bugs.

### 5. Stateless server, all state in Postgres
No in-memory game state on server. Vercel functions can scale
horizontally for free. Game can run on a single Vercel function instance
or 100, with no code changes.

### 6. Idempotent move submission
Submitting the same move twice is safe. Double-clicking doesn't
double-count.

## The 8 bot strategies (Practice Mode)

Standard Axelrod-tournament strategies:

1. Always Cooperate
2. Always Compete (Defect)
3. Tit-for-Tat
4. Tit-for-Two-Tats
5. Grim Trigger
6. Pavlov (Win-Stay-Lose-Shift)
7. Random
8. Prober (mostly TFT, occasionally defects to test)

Each implemented as pure function: `(history: Move[]) => 'C' | 'D'`.
Unit tested with deterministic sequences.

## Default payoff matrix

Standard PD:
- Both cooperate: 3, 3
- I cooperate, they defect: 0, 5
- I defect, they cooperate: 5, 0
- Both defect: 1, 1

Configurable per session.

## Build phases

| Phase | Scope | Estimated time |
|-------|-------|----------------|
| 1 | Foundation: schema, auth, dashboards skeleton | 3-4 days |
| 2 | Practice Mode complete | 4-5 days |
| 3 | Play Mode (4-player synchronized) | 7-10 days |
| 4 | Instructor console + analytics | 4-5 days |
| 5 | LLM student debriefs | 2-3 days |
| 6 | LLM instructor class reports | 1-2 days |
| 7 | LLM practice mode coaching | 2 days |
| 8 | LLM opponents (experimental) | 4-5 days |
| 9 | Hardening, docs, handoff | 3-5 days |

Total: 6-7 weeks part-time, 3-4 weeks full-time.

## Cost projections

| Scale | Cost/month |
|-------|-----------|
| MVP (100 students, free tier with risks) | $0 |
| MVP reliable (100 students, Supabase Pro) | $25 |
| 500 simultaneous students | $25-45 |
| 1000 simultaneous students | $40-65 |
| With LLM analysis features | +$1-10/month |

Per-student annual cost at university scale: ~$0.15-0.30. Compare to
HBP simulation license at $15-30 per student per use.

## Hosting decision

NOT AWS. Vercel + Supabase chosen because:
- Free tier covers MVP comfortably
- Zero DevOps required
- Both run on AWS underneath but expose friendly PaaS interface
- Mumbai region for low latency to Indian users

Project on E:\software\dev\strategylab (HDD; npm install ~5min instead of 1)

## Phase 1 deliverables (already completed)

1. **`supabase/migrations/0001_initial_schema.sql`** — 13 tables:
   profiles, classes, enrollments, invitations, sessions, groups,
   participants, practice_runs, practice_moves, rounds, moves,
   round_results, chat_messages

2. **`supabase/migrations/0002_rls_policies.sql`** — Row-Level Security
   on every table. Students see only their own data, instructors only
   their classes, admins everything. Critical: students don't see
   other players' moves until round closes (enforced at DB level).

3. **`PHASE_1_SETUP.md`** — Setup guide for Supabase project, running
   migrations, configuring auth, creating first admin.

4. **`CLAUDE.md`** — Instructions for Claude Code in VS Code.

## Pending for Drop 2

- Next.js project scaffold (package.json, configs)
- Supabase client setup (browser + server clients)
- Magic-link auth flow with route protection middleware
- Empty dashboard skeletons (student, instructor, admin)
- Class creation + student invitation UI
- Dev quick-add admin page
- README with run/deploy instructions

## IP hygiene

- Don't name it "Negotiator's Dilemma"
- Don't use HBP scenarios (political campaign, hikers, condo neighbors)
- Don't reference Wheeler or HBP anywhere
- Cite Axelrod's "Evolution of Cooperation" (1984) in About page
- Display name configurable in `src/config/branding.ts`

## Workflow

- This Claude Project: planning, architecture, full-file generation
- Claude Code in VS Code: editing, debugging, multi-file refactors,
  running commands
- GitHub: source of truth, private repo
- Vercel: auto-deploys on push to main, preview deploys per PR
- Supabase: managed manually via dashboard or CLI

## Open questions / not yet decided

- Final user-facing branding (using "StrategyLab" placeholder)
- Whether to open-source the codebase after handoff
- Specific instructor onboarding flow (covered later in Phase 4)
- Bonus rounds chat moderation (defer to Phase 9 if needed)

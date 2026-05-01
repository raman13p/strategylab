# StrategyLab

MBA negotiation simulation built on public-domain game theory (Axelrod, Rapoport).

## Stack

- Next.js 15 (App Router) · TypeScript strict
- Supabase (Postgres + Auth, Mumbai)
- Tailwind CSS 4 + shadcn/ui
- Vercel (hosting)

## Local development

### 1. Clone and install

```bash
git clone <repo>
cd strategylab
npm install
```

### 2. Environment variables

```bash
cp .env.local.example .env.local
# Fill in values from Supabase Project Settings → API
```

### 3. Generate database types

```bash
npm run gen:types
```

### 4. Run dev server

```bash
npm run dev
# Opens at http://localhost:3000
```

### 5. Sign in

Go to `http://localhost:3000/sign-in`. Enter an email that exists in the
`profiles` table. Check your inbox for the magic link.

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Local dev server on :3000 |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run test` | Unit tests |
| `npm run gen:types` | Regenerate DB types from Supabase |

## Auth model

Invite-only. No public signup. Admins create user accounts via
`/admin/dev-tools` (requires `ENABLE_DEV_TOOLS=true`).

## Deployment

Push to `main` triggers a Vercel deploy. Set env vars in the Vercel
dashboard — never commit `.env.local`.

Run Supabase migrations manually before deploying schema changes:

```bash
supabase db push
```

## Database schema

13 tables: profiles, classes, enrollments, invitations, sessions, groups,
participants, practice_runs, practice_moves, rounds, moves,
round_results, chat_messages.

RLS is enabled on all tables. See `supabase/migrations/` for full schema
and policies.

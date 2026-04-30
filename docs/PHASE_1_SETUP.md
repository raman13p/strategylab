# StrategyLab — Phase 1 Setup Guide

This is the foundation phase. Database schema, RLS policies, project skeleton.
By the end of Phase 1, you should have a deployed app where an instructor
can sign in and create a class, and a student can accept an invitation and
appear in that class. No game logic yet — that's Phase 2.

---

## What you need before starting

1. **GitHub account** — for the repo and Vercel integration
2. **Vercel account** — sign up free at vercel.com (use GitHub login)
3. **Supabase account** — sign up free at supabase.com
4. **Node.js 20+** installed locally
5. **A code editor** (VS Code, Cursor, etc.)

Time estimate for setup: 1-2 hours if everything goes smoothly.

---

## Step 1: Create the Supabase project

1. Go to supabase.com → New Project
2. Name it `strategylab` (or whatever — this is internal)
3. Choose a strong database password and **save it somewhere**
4. Pick the region closest to your university (probably Mumbai or Singapore)
5. Wait ~2 minutes for provisioning

---

## Step 2: Run the migrations

You have two options:

### Option A: Supabase Dashboard (simpler for first time)

1. In your Supabase project, go to **SQL Editor**
2. Open `supabase/migrations/0001_initial_schema.sql` from this delivery
3. Paste the entire contents into the SQL Editor
4. Click **Run**
5. You should see "Success. No rows returned."
6. Repeat for `0002_rls_policies.sql`

### Option B: Supabase CLI (recommended long-term)

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

Project ref is in your Supabase project URL: `https://<project-ref>.supabase.co`

---

## Step 3: Verify the schema

In the Supabase Dashboard → **Database** → **Tables**, you should see:

- profiles
- classes
- enrollments
- invitations
- sessions
- groups
- participants
- practice_runs
- practice_moves
- rounds
- moves
- round_results
- chat_messages

If any are missing, the migration didn't run cleanly. Check the SQL Editor history for errors.

---

## Step 4: Configure Auth (magic link only)

1. In Supabase Dashboard → **Authentication** → **Providers**
2. **Disable** Email (the password-based one)
3. **Enable** Email magic link
4. Set "Site URL" to `http://localhost:3000` for now
5. Add `https://your-vercel-domain.vercel.app` to "Redirect URLs" (we'll get this URL in step 7)

**Important:** Disable the public signup. We're invite-only.

In **Authentication** → **Settings**:
- Set "Enable email signups" to **OFF**
- We'll create users programmatically via the invitations flow

---

## Step 5: Create yourself as the first admin

Since signups are disabled, you need to create the first admin manually.

In SQL Editor, run:

```sql
-- 1. Create yourself in auth.users via Supabase dashboard:
--    Authentication → Users → "Add user" → "Create new user"
--    Use your real email. Set "Auto confirm user" = ON.
--    This will create a row in auth.users with a UUID.

-- 2. Then run this, replacing the UUID with the one from step 1:
insert into profiles (id, email, full_name, role)
values (
  '<paste-your-uuid-here>',
  'your-email@university.edu',
  'Your Name',
  'admin'
);
```

You'll need this admin account later to seed the first instructors.

---

## Step 6: What's next (Phase 1 continued)

The next code drops in Phase 1 will give you:

1. The Next.js app scaffold (`create-next-app` + initial structure)
2. Supabase client setup (browser + server)
3. Magic-link auth flow
4. The first dashboard pages: `/instructor` and `/student`
5. The class management UI for instructors
6. The invitation flow

I'll deliver these in 2-3 more drops with clear checkpoints.

---

## Things that might go wrong (and what to do)

**"relation auth.users does not exist"** — You're running the migration in the wrong project, or `auth` schema isn't initialized. Open a fresh project.

**"function gen_random_uuid does not exist"** — Run `create extension if not exists pgcrypto;` first.

**RLS errors when querying** — RLS is doing its job. Either you're not authenticated, or your role doesn't have access. Use the SQL Editor (which bypasses RLS as service role) to inspect data directly.

**Migrations partially applied** — If something failed mid-way, drop the failing tables and re-run. Or nuke the project and start fresh (it's free and takes 2 min).

---

## Decision checkpoint before we continue

Before I deliver the Next.js scaffold, please confirm:

1. ☐ Both migrations ran without errors
2. ☐ All 13 tables exist
3. ☐ You created yourself as admin in `profiles`
4. ☐ Magic-link auth is enabled, password auth is disabled
5. ☐ Public signups are disabled

Once these are checked, I'll deliver the Next.js + auth scaffold.

If anything is unclear or fails, tell me what error you hit and I'll help debug.

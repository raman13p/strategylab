-- StrategyLab — Phase 1 schema
-- Run via: supabase db push  OR  paste into Supabase SQL editor

-- =============================================================================
-- ENUMS
-- =============================================================================

create type user_role as enum ('admin', 'instructor', 'student');
create type session_mode as enum ('practice', 'play');
create type session_status as enum ('draft', 'lobby', 'active', 'completed', 'cancelled');
create type scoring_mode as enum ('pooled', 'pairwise');
create type move_choice as enum ('cooperate', 'compete');

-- Bot strategies for Practice Mode (8 strategies)
-- Names follow common usage in negotiation pedagogy (descriptive English).
-- Behaviors derived from public-domain game theory (Axelrod, Rapoport).
create type bot_strategy as enum (
  'cooperate',         -- Always cooperates
  'compete',           -- Always competes
  'tit_for_tat',       -- Cooperates first, then matches opponent's move
  'grudge',            -- Cooperates until competed against; forgives only after 2 cooperations
  'grim_trigger',      -- Cooperates until competed against once, then competes forever
  'random',            -- 50/50 each round
  'slow_to_anger',     -- Defects only after opponent competes 2x in a row
  'slow_to_trust'      -- Competes until opponent cooperates 2x in a row
);

-- =============================================================================
-- USERS & AUTH
-- =============================================================================
-- Note: Supabase Auth manages auth.users. We mirror identity here with our
-- own profile table for app-specific fields (role, display name, etc.)

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role user_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on profiles(role);

-- =============================================================================
-- CLASSES & ENROLLMENTS
-- =============================================================================

create table classes (
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid not null references profiles(id) on delete restrict,
  name text not null,
  semester text,                       -- e.g. "Spring 2026"
  description text,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create index classes_instructor_idx on classes(instructor_id);

create table enrollments (
  class_id uuid not null references classes(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  primary key (class_id, user_id)
);

create index enrollments_user_idx on enrollments(user_id);

-- Pending invites — student rows in profiles are auto-created on first
-- magic-link click; this table tracks pre-account invitations.
create table invitations (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  email text not null,
  invited_by uuid not null references profiles(id) on delete restrict,
  token text not null unique,         -- random URL-safe token
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index invitations_email_idx on invitations(email);
create index invitations_class_idx on invitations(class_id);

-- =============================================================================
-- SESSIONS
-- =============================================================================
-- A "session" is one instance of running the simulation for a class.
-- Could be Practice Mode (solo) or Play Mode (group).

create table sessions (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  created_by uuid not null references profiles(id) on delete restrict,

  mode session_mode not null,
  status session_status not null default 'draft',

  -- Display / scenario
  title text not null,                          -- e.g. "Week 5 — Negotiation Sim"
  scenario_label text,                          -- instructor's flavor text
  scenario_description text,

  -- Game configuration
  num_rounds int not null default 10,
  round_seconds int not null default 30,
  group_size int not null default 4,            -- play mode only

  -- Scoring (we support both per session)
  scoring_mode scoring_mode not null default 'pairwise',

  -- Payoff matrix (configurable). Stored as JSONB for flexibility.
  -- Standard PD defaults: CC=3,3 / CD=0,5 / DC=5,0 / DD=1,1
  payoff_matrix jsonb not null default '{
    "CC": [3, 3],
    "CD": [0, 5],
    "DC": [5, 0],
    "DD": [1, 1]
  }'::jsonb,

  -- Bonus rounds: extra rounds with point multiplier and chat enabled
  bonus_enabled boolean not null default false,
  bonus_rounds int not null default 0,
  bonus_multiplier numeric(4,2) not null default 2.0,
  bonus_chat_enabled boolean not null default true,

  -- Timeout behavior: what happens if a student doesn't submit a move
  default_move_on_timeout move_choice not null default 'compete',

  -- Reveal settings
  reveal_identities boolean not null default false,  -- show real names vs labels
  reveal_strategy_after boolean not null default true, -- reveal bot strategy at end

  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index sessions_class_idx on sessions(class_id);
create index sessions_status_idx on sessions(status);

-- =============================================================================
-- GROUPS & PARTICIPANTS (Play Mode)
-- =============================================================================

create table groups (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  group_number int not null,
  created_at timestamptz not null default now(),
  unique (session_id, group_number)
);

create index groups_session_idx on groups(session_id);

create table participants (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,  -- null = bot slot
  bot_strategy bot_strategy,                                  -- non-null if bot
  anonymous_label text not null,                              -- "Player A", "Player B"
  joined_at timestamptz not null default now(),

  -- Either user_id OR bot_strategy must be set, not both
  constraint participant_is_human_or_bot check (
    (user_id is not null and bot_strategy is null) or
    (user_id is null and bot_strategy is not null)
  ),

  unique (group_id, anonymous_label)
);

create index participants_group_idx on participants(group_id);
create index participants_user_idx on participants(user_id);

-- =============================================================================
-- PRACTICE MODE SESSIONS (single player vs bot)
-- =============================================================================
-- Practice Mode is simpler — one student vs one bot. We don't use the
-- group/participant structure for it.

create table practice_runs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,  -- optional: assigned by instructor
  user_id uuid not null references profiles(id) on delete cascade,
  bot_strategy bot_strategy not null,
  num_rounds int not null,

  -- Did the student correctly identify the bot's strategy at the end?
  guessed_strategy bot_strategy,
  guess_correct boolean,

  total_score_user int not null default 0,
  total_score_bot int not null default 0,

  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index practice_runs_user_idx on practice_runs(user_id);
create index practice_runs_session_idx on practice_runs(session_id);

-- Per-round moves in Practice Mode
create table practice_moves (
  id uuid primary key default gen_random_uuid(),
  practice_run_id uuid not null references practice_runs(id) on delete cascade,
  round_number int not null,
  user_move move_choice not null,
  bot_move move_choice not null,
  user_points int not null,
  bot_points int not null,
  played_at timestamptz not null default now(),
  unique (practice_run_id, round_number)
);

create index practice_moves_run_idx on practice_moves(practice_run_id);

-- =============================================================================
-- ROUNDS & MOVES (Play Mode)
-- =============================================================================

create table rounds (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  group_id uuid not null references groups(id) on delete cascade,
  round_number int not null,
  is_bonus boolean not null default false,
  point_multiplier numeric(4,2) not null default 1.0,

  started_at timestamptz not null default now(),
  deadline_at timestamptz not null,                    -- server-authoritative
  completed_at timestamptz,

  unique (group_id, round_number)
);

create index rounds_session_idx on rounds(session_id);
create index rounds_group_idx on rounds(group_id);
create index rounds_deadline_idx on rounds(deadline_at) where completed_at is null;

create table moves (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references rounds(id) on delete cascade,
  participant_id uuid not null references participants(id) on delete cascade,
  choice move_choice not null,
  submitted_at timestamptz not null default now(),
  was_timeout boolean not null default false,         -- true if filled by default
  unique (round_id, participant_id)
);

create index moves_round_idx on moves(round_id);
create index moves_participant_idx on moves(participant_id);

-- Per-round results (computed when round closes)
create table round_results (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references rounds(id) on delete cascade,
  participant_id uuid not null references participants(id) on delete cascade,
  base_points int not null,                           -- before multiplier
  final_points numeric(8,2) not null,                 -- after multiplier
  -- For pairwise mode: detailed breakdown per matchup
  pairwise_breakdown jsonb,                           -- [{vs: "Player B", their_move: "C", points: 5}, ...]
  unique (round_id, participant_id)
);

create index round_results_round_idx on round_results(round_id);
create index round_results_participant_idx on round_results(participant_id);

-- =============================================================================
-- CHAT (bonus rounds only)
-- =============================================================================

create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  round_id uuid references rounds(id) on delete cascade,
  participant_id uuid not null references participants(id) on delete cascade,
  message text not null,
  sent_at timestamptz not null default now()
);

create index chat_messages_group_idx on chat_messages(group_id, sent_at);

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Auto-update updated_at on profiles
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_set_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- Helper: is the current user an instructor for a given class?
create or replace function is_instructor_of(target_class_id uuid)
returns boolean as $$
  select exists (
    select 1 from classes
    where id = target_class_id
      and instructor_id = auth.uid()
  );
$$ language sql stable security definer;

-- Helper: is the current user enrolled in a given class?
create or replace function is_enrolled_in(target_class_id uuid)
returns boolean as $$
  select exists (
    select 1 from enrollments
    where class_id = target_class_id
      and user_id = auth.uid()
  );
$$ language sql stable security definer;

-- Helper: current user's role
create or replace function current_user_role()
returns user_role as $$
  select role from profiles where id = auth.uid();
$$ language sql stable security definer;

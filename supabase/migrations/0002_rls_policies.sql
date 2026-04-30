-- StrategyLab — Phase 1 Row-Level Security policies
-- These run AFTER 0001_initial_schema.sql

-- =============================================================================
-- ENABLE RLS ON ALL TABLES
-- =============================================================================

alter table profiles          enable row level security;
alter table classes           enable row level security;
alter table enrollments       enable row level security;
alter table invitations       enable row level security;
alter table sessions          enable row level security;
alter table groups            enable row level security;
alter table participants      enable row level security;
alter table practice_runs     enable row level security;
alter table practice_moves    enable row level security;
alter table rounds            enable row level security;
alter table moves             enable row level security;
alter table round_results     enable row level security;
alter table chat_messages     enable row level security;

-- =============================================================================
-- PROFILES
-- =============================================================================

-- Users can read their own profile
create policy "users read own profile"
  on profiles for select
  using (id = auth.uid());

-- Instructors can read profiles of students enrolled in their classes
create policy "instructors read students in their classes"
  on profiles for select
  using (
    current_user_role() in ('instructor', 'admin')
    and exists (
      select 1 from enrollments e
      join classes c on c.id = e.class_id
      where e.user_id = profiles.id
        and c.instructor_id = auth.uid()
    )
  );

-- Admins read all profiles
create policy "admins read all profiles"
  on profiles for select
  using (current_user_role() = 'admin');

-- Users update only their own profile (and cannot change role)
create policy "users update own profile"
  on profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));

-- Admins can do anything with profiles
create policy "admins full access profiles"
  on profiles for all
  using (current_user_role() = 'admin');

-- =============================================================================
-- CLASSES
-- =============================================================================

-- Instructors see and manage their own classes
create policy "instructors manage own classes"
  on classes for all
  using (instructor_id = auth.uid())
  with check (instructor_id = auth.uid());

-- Students see classes they're enrolled in
create policy "students read enrolled classes"
  on classes for select
  using (is_enrolled_in(id));

-- Admins see all classes
create policy "admins read all classes"
  on classes for select
  using (current_user_role() = 'admin');

-- =============================================================================
-- ENROLLMENTS
-- =============================================================================

-- Students see their own enrollments
create policy "students read own enrollments"
  on enrollments for select
  using (user_id = auth.uid());

-- Instructors see enrollments in their classes
create policy "instructors read class enrollments"
  on enrollments for select
  using (is_instructor_of(class_id));

-- Instructors manage enrollments in their classes
create policy "instructors manage class enrollments"
  on enrollments for all
  using (is_instructor_of(class_id))
  with check (is_instructor_of(class_id));

-- =============================================================================
-- INVITATIONS
-- =============================================================================

-- Instructors manage invitations for their classes
create policy "instructors manage invitations"
  on invitations for all
  using (is_instructor_of(class_id))
  with check (is_instructor_of(class_id));

-- =============================================================================
-- SESSIONS
-- =============================================================================

-- Instructors manage sessions in their classes
create policy "instructors manage own class sessions"
  on sessions for all
  using (is_instructor_of(class_id))
  with check (is_instructor_of(class_id));

-- Students read sessions in classes they're enrolled in
create policy "students read class sessions"
  on sessions for select
  using (is_enrolled_in(class_id));

-- =============================================================================
-- GROUPS
-- =============================================================================

-- Instructors manage groups in their sessions
create policy "instructors manage groups"
  on groups for all
  using (
    exists (
      select 1 from sessions s
      where s.id = groups.session_id
        and is_instructor_of(s.class_id)
    )
  );

-- Students read their own group (the one they're a participant in)
create policy "students read own group"
  on groups for select
  using (
    exists (
      select 1 from participants p
      where p.group_id = groups.id
        and p.user_id = auth.uid()
    )
  );

-- =============================================================================
-- PARTICIPANTS
-- =============================================================================

-- Instructors manage participants in their sessions
create policy "instructors manage participants"
  on participants for all
  using (
    exists (
      select 1 from groups g
      join sessions s on s.id = g.session_id
      where g.id = participants.group_id
        and is_instructor_of(s.class_id)
    )
  );

-- Students see participants in their own group
create policy "students read own group participants"
  on participants for select
  using (
    exists (
      select 1 from participants me
      where me.group_id = participants.group_id
        and me.user_id = auth.uid()
    )
  );

-- =============================================================================
-- PRACTICE RUNS
-- =============================================================================

-- Students manage their own practice runs
create policy "students manage own practice runs"
  on practice_runs for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Instructors read practice runs assigned to their sessions
create policy "instructors read class practice runs"
  on practice_runs for select
  using (
    session_id is not null
    and exists (
      select 1 from sessions s
      where s.id = practice_runs.session_id
        and is_instructor_of(s.class_id)
    )
  );

-- =============================================================================
-- PRACTICE MOVES
-- =============================================================================

-- Students manage moves for their own runs
create policy "students manage own practice moves"
  on practice_moves for all
  using (
    exists (
      select 1 from practice_runs pr
      where pr.id = practice_moves.practice_run_id
        and pr.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from practice_runs pr
      where pr.id = practice_moves.practice_run_id
        and pr.user_id = auth.uid()
    )
  );

-- Instructors read practice moves for their sessions
create policy "instructors read class practice moves"
  on practice_moves for select
  using (
    exists (
      select 1 from practice_runs pr
      join sessions s on s.id = pr.session_id
      where pr.id = practice_moves.practice_run_id
        and is_instructor_of(s.class_id)
    )
  );

-- =============================================================================
-- ROUNDS
-- =============================================================================

-- Instructors manage rounds in their sessions
create policy "instructors manage rounds"
  on rounds for all
  using (
    exists (
      select 1 from sessions s
      where s.id = rounds.session_id
        and is_instructor_of(s.class_id)
    )
  );

-- Students read rounds for their own group
create policy "students read own group rounds"
  on rounds for select
  using (
    exists (
      select 1 from participants p
      where p.group_id = rounds.group_id
        and p.user_id = auth.uid()
    )
  );

-- =============================================================================
-- MOVES
-- =============================================================================

-- Students INSERT only their own moves
create policy "students submit own moves"
  on moves for insert
  with check (
    exists (
      select 1 from participants p
      where p.id = moves.participant_id
        and p.user_id = auth.uid()
    )
  );

-- Students read their own moves
create policy "students read own moves"
  on moves for select
  using (
    exists (
      select 1 from participants p
      where p.id = moves.participant_id
        and p.user_id = auth.uid()
    )
  );

-- IMPORTANT: Students do NOT see other players' moves until the round closes.
-- We enforce this in the API layer (only return moves for completed rounds).
-- A more strict DB-level rule:
create policy "students read group moves after round closes"
  on moves for select
  using (
    exists (
      select 1 from rounds r
      join participants me on me.group_id = r.group_id
      where r.id = moves.round_id
        and me.user_id = auth.uid()
        and r.completed_at is not null
    )
  );

-- Instructors read all moves in their sessions
create policy "instructors read all moves"
  on moves for select
  using (
    exists (
      select 1 from rounds r
      join sessions s on s.id = r.session_id
      where r.id = moves.round_id
        and is_instructor_of(s.class_id)
    )
  );

-- =============================================================================
-- ROUND RESULTS
-- =============================================================================

-- Students read results for rounds in their own group
create policy "students read own group round results"
  on round_results for select
  using (
    exists (
      select 1 from rounds r
      join participants me on me.group_id = r.group_id
      where r.id = round_results.round_id
        and me.user_id = auth.uid()
    )
  );

-- Instructors read all round results in their sessions
create policy "instructors read all round results"
  on round_results for select
  using (
    exists (
      select 1 from rounds r
      join sessions s on s.id = r.session_id
      where r.id = round_results.round_id
        and is_instructor_of(s.class_id)
    )
  );

-- Round results are written by service role only (server-side scoring engine).
-- No INSERT/UPDATE policies for regular users.

-- =============================================================================
-- CHAT MESSAGES
-- =============================================================================

-- Students send messages to their own group
create policy "students send own group chat"
  on chat_messages for insert
  with check (
    exists (
      select 1 from participants p
      where p.id = chat_messages.participant_id
        and p.user_id = auth.uid()
        and p.group_id = chat_messages.group_id
    )
  );

-- Students read chat in their own group
create policy "students read own group chat"
  on chat_messages for select
  using (
    exists (
      select 1 from participants p
      where p.group_id = chat_messages.group_id
        and p.user_id = auth.uid()
    )
  );

-- Instructors read all chat in their sessions
create policy "instructors read all chat"
  on chat_messages for select
  using (
    exists (
      select 1 from groups g
      join sessions s on s.id = g.session_id
      where g.id = chat_messages.group_id
        and is_instructor_of(s.class_id)
    )
  );

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types/database";
import { scoreRound, type GroupMove } from "@/lib/scoring/play";
import type { PayoffMatrix } from "@/lib/scoring/practice";
import type { MoveChoice } from "@/lib/types/session";

interface RouteParams { params: Promise<{ id: string }> }

function getServiceClient() {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} }, auth: { persistSession: false, autoRefreshToken: false } }
  );
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const { id: sessionId } = await params;

  // Auth check via regular client
  const cookieStore = await cookies();
  const userClient = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(s) { try { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {} },
      },
    }
  );
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const groupId: string | undefined = body?.group_id;
  if (!groupId) return NextResponse.json({ error: "group_id required" }, { status: 400 });

  const svc = getServiceClient();

  // Find open round for this group
  const { data: round } = await svc
    .from("rounds")
    .select("id, round_number, deadline_at, completed_at, is_bonus, point_multiplier, session_id")
    .eq("session_id", sessionId)
    .eq("group_id", groupId)
    .is("completed_at", null)
    .order("round_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!round) return NextResponse.json({ error: "No open round" }, { status: 409 });

  const now = new Date();
  const deadline = new Date(round.deadline_at);
  const isInstructor = body?.force === true;
  if (!isInstructor && deadline > now) {
    return NextResponse.json({ error: "Round not yet expired" }, { status: 409 });
  }

  // Fetch session config
  const { data: session } = await svc
    .from("sessions")
    .select("num_rounds, scoring_mode, payoff_matrix, round_seconds, default_move_on_timeout, bonus_enabled, bonus_rounds, bonus_multiplier")
    .eq("id", sessionId)
    .single();

  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  // Fetch all participants in the group
  const { data: participants } = await svc
    .from("participants")
    .select("id, anonymous_label")
    .eq("group_id", groupId);

  if (!participants?.length) return NextResponse.json({ error: "No participants" }, { status: 409 });

  // Fetch submitted moves
  const { data: submittedMoves } = await svc
    .from("moves")
    .select("participant_id, choice")
    .eq("round_id", round.id);

  const submittedMap = new Map(
    (submittedMoves ?? []).map((m) => [m.participant_id, m.choice as MoveChoice])
  );

  const defaultChoice = (session.default_move_on_timeout as MoveChoice) ?? "compete";

  // Insert timeout moves for participants who didn't submit
  const timeoutInserts = participants
    .filter((p) => !submittedMap.has(p.id))
    .map((p) => ({
      round_id: round.id,
      participant_id: p.id,
      choice: defaultChoice,
      was_timeout: true,
      submitted_at: now.toISOString(),
    }));

  if (timeoutInserts.length > 0) {
    await svc.from("moves").insert(timeoutInserts);
  }

  // Build group moves for scoring
  const groupMoves: GroupMove[] = participants.map((p) => ({
    participantId: p.id,
    anonymousLabel: p.anonymous_label,
    choice: submittedMap.get(p.id) ?? defaultChoice,
  }));

  const matrix = session.payoff_matrix as unknown as PayoffMatrix;
  const scores = scoreRound(groupMoves, matrix, session.scoring_mode as "pairwise" | "pooled", round.point_multiplier);

  // Insert round results
  const resultInserts = scores.map((s) => ({
    round_id: round.id,
    participant_id: s.participantId,
    base_points: s.basePoints,
    final_points: s.finalPoints,
    pairwise_breakdown: s.pairingResults as unknown as Database["public"]["Tables"]["round_results"]["Insert"]["pairwise_breakdown"],
  }));

  await svc.from("round_results").insert(resultInserts);

  // Close round
  await svc.from("rounds").update({ completed_at: now.toISOString() }).eq("id", round.id);

  // Determine if this was the last round
  const isLastRound = round.round_number >= session.num_rounds;

  if (isLastRound) {
    // Check if all groups in session are also done (for session-level completion)
    const { data: openRounds } = await svc
      .from("rounds")
      .select("id")
      .eq("session_id", sessionId)
      .is("completed_at", null);

    if (!openRounds?.length) {
      await svc
        .from("sessions")
        .update({ status: "completed", completed_at: now.toISOString() })
        .eq("id", sessionId);
    }
    return NextResponse.json({ ok: true, complete: true });
  }

  // Create next round
  const nextDeadline = new Date(now.getTime() + session.round_seconds * 1000);
  await svc.from("rounds").insert({
    session_id: sessionId,
    group_id: groupId,
    round_number: round.round_number + 1,
    deadline_at: nextDeadline.toISOString(),
    is_bonus: false,
    point_multiplier: 1,
  });

  return NextResponse.json({ ok: true, complete: false, nextRound: round.round_number + 1 });
}

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SessionState, RoundResultSummary, PairingResult } from "@/lib/types/session";
import type { PayoffMatrix } from "@/lib/scoring/practice";

interface RouteParams { params: Promise<{ id: string }> }

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { id: sessionId } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  // Fetch session
  const { data: session } = await supabase
    .from("sessions")
    .select("id, title, status, num_rounds, round_seconds, scoring_mode, payoff_matrix, reveal_identities, scenario_description, scenario_label, class_id")
    .eq("id", sessionId)
    .single();

  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Find this user's participant record (if any)
  const { data: participant } = await supabase
    .from("participants")
    .select("id, anonymous_label, group_id")
    .eq("user_id", user.id)
    .filter("group_id", "in", `(select id from groups where session_id = '${sessionId}')`)
    .maybeSingle();

  // Fetch group info (participants + submission status)
  let groupState = null;
  if (participant) {
    const { data: group } = await supabase
      .from("groups")
      .select("id, group_number")
      .eq("id", participant.group_id)
      .single();

    if (group) {
      const { data: groupParticipants } = await supabase
        .from("participants")
        .select("id, anonymous_label")
        .eq("group_id", group.id);

      // Find current round to check submission status
      const { data: currentRound } = await supabase
        .from("rounds")
        .select("id, completed_at")
        .eq("session_id", sessionId)
        .eq("group_id", group.id)
        .is("completed_at", null)
        .order("round_number", { ascending: false })
        .limit(1)
        .maybeSingle();

      let submittedIds = new Set<string>();
      if (currentRound) {
        const { data: moves } = await supabase
          .from("moves")
          .select("participant_id")
          .eq("round_id", currentRound.id);
        submittedIds = new Set((moves ?? []).map((m) => m.participant_id));
      }

      groupState = {
        id: group.id,
        group_number: group.group_number,
        participants: (groupParticipants ?? []).map((p) => ({
          id: p.id,
          anonymous_label: p.anonymous_label,
          hasSubmitted: submittedIds.has(p.id),
        })),
      };
    }
  }

  // Fetch current round for this group
  let currentRound = null;
  if (participant) {
    const { data: round } = await supabase
      .from("rounds")
      .select("id, round_number, deadline_at, completed_at, is_bonus, point_multiplier")
      .eq("session_id", sessionId)
      .eq("group_id", participant.group_id)
      .is("completed_at", null)
      .order("round_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (round) {
      // Check if user has moved this round
      const { data: myMove } = await supabase
        .from("moves")
        .select("choice")
        .eq("round_id", round.id)
        .eq("participant_id", participant.id)
        .maybeSingle();

      currentRound = {
        id: round.id,
        round_number: round.round_number,
        deadline_at: round.deadline_at,
        completed_at: round.completed_at,
        is_bonus: round.is_bonus,
        point_multiplier: round.point_multiplier,
        myMove: myMove?.choice ?? null,
      };
    }
  }

  // Fetch completed round results for this participant
  const roundResults: RoundResultSummary[] = [];
  if (participant) {
    const { data: results } = await supabase
      .from("round_results")
      .select("round_id, base_points, final_points, pairwise_breakdown, rounds(round_number)")
      .eq("participant_id", participant.id)
      .order("round_id");

    let totalScore = 0;
    for (const r of results ?? []) {
      const rnd = r as typeof r & { rounds: { round_number: number } | null };
      roundResults.push({
        round_id: r.round_id,
        round_number: rnd.rounds?.round_number ?? 0,
        my_points: r.base_points,
        final_points: r.final_points,
        pairwise_breakdown: r.pairwise_breakdown as Record<string, PairingResult> | null,
      });
      totalScore += r.final_points;
    }

    const payoffMatrix = session.payoff_matrix as unknown as PayoffMatrix;

    const state: SessionState = {
      session: {
        id: session.id,
        title: session.title,
        status: session.status as SessionState["session"]["status"],
        num_rounds: session.num_rounds,
        round_seconds: session.round_seconds,
        scoring_mode: session.scoring_mode as "pairwise" | "pooled",
        payoff_matrix: payoffMatrix,
        reveal_identities: session.reveal_identities,
        scenario_description: session.scenario_description,
        scenario_label: session.scenario_label,
      },
      myParticipant: participant
        ? { id: participant.id, anonymous_label: participant.anonymous_label, group_id: participant.group_id }
        : null,
      group: groupState,
      currentRound,
      roundResults,
      totalScore,
    };

    return NextResponse.json(state);
  }

  // User not yet a participant (lobby state)
  const payoffMatrix = session.payoff_matrix as unknown as PayoffMatrix;
  const state: SessionState = {
    session: {
      id: session.id,
      title: session.title,
      status: session.status as SessionState["session"]["status"],
      num_rounds: session.num_rounds,
      round_seconds: session.round_seconds,
      scoring_mode: session.scoring_mode as "pairwise" | "pooled",
      payoff_matrix: payoffMatrix,
      reveal_identities: session.reveal_identities,
      scenario_description: session.scenario_description,
      scenario_label: session.scenario_label,
    },
    myParticipant: null,
    group: null,
    currentRound: null,
    roundResults: [],
    totalScore: 0,
  };

  return NextResponse.json(state);
}

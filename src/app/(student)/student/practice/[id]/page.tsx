import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GameClient } from "./game-client";
import { DEFAULT_GAME_CONFIG } from "@/config/game";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PracticeRunPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: run } = await supabase
    .from("practice_runs")
    .select("id, num_rounds, completed_at, total_score_user, total_score_bot, bot_strategy, guessed_strategy, guess_correct")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!run) notFound();

  const { data: moves } = await supabase
    .from("practice_moves")
    .select("round_number, user_move, bot_move, user_points, bot_points")
    .eq("practice_run_id", id)
    .order("round_number");

  // Only reveal bot_strategy to client after game is complete
  const revealedStrategy = run.completed_at ? run.bot_strategy : null;

  return (
    <GameClient
      runId={id}
      numRounds={run.num_rounds}
      isComplete={!!run.completed_at}
      totalScoreUser={run.total_score_user}
      totalScoreBot={run.total_score_bot}
      revealedStrategy={revealedStrategy}
      guessedStrategy={run.guessed_strategy ?? null}
      guessCorrect={run.guess_correct ?? null}
      initialMoves={(moves ?? []).map((m) => ({
        round: m.round_number,
        userMove: m.user_move as "cooperate" | "compete",
        botMove: m.bot_move as "cooperate" | "compete",
        userPoints: m.user_points,
        botPoints: m.bot_points,
      }))}
      payoffMatrix={DEFAULT_GAME_CONFIG.payoffMatrix}
    />
  );
}

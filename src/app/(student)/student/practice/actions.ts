"use server";

import { createClient } from "@/lib/supabase/server";
import { getNextMove, type BotStrategy } from "@/lib/strategies";
import { computePoints } from "@/lib/scoring/practice";
import { DEFAULT_GAME_CONFIG } from "@/config/game";
import type { Move } from "@/lib/strategies/types";
import { redirect } from "next/navigation";

const BOT_STRATEGIES: BotStrategy[] = [
  "cooperate",
  "compete",
  "tit_for_tat",
  "grim_trigger",
  "grudge",
  "random",
  "slow_to_anger",
  "slow_to_trust",
];

function pickRandomStrategy(): BotStrategy {
  return BOT_STRATEGIES[Math.floor(Math.random() * BOT_STRATEGIES.length)];
}

export async function startPracticeRun(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const numRounds = Math.max(1, Math.min(20, Number(formData.get("numRounds")) || DEFAULT_GAME_CONFIG.numRounds));
  const botStrategy = pickRandomStrategy();

  const { data: run, error } = await supabase
    .from("practice_runs")
    .insert({
      user_id: user.id,
      num_rounds: numRounds,
      bot_strategy: botStrategy,
    })
    .select("id")
    .single();

  if (error || !run) throw new Error("Failed to create practice run");

  redirect(`/student/practice/${run.id}`);
}

export async function submitMove(runId: string, userMove: Move) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthenticated" };

  const { data: run } = await supabase
    .from("practice_runs")
    .select("id, num_rounds, bot_strategy, completed_at")
    .eq("id", runId)
    .eq("user_id", user.id)
    .single();

  if (!run) return { error: "Run not found" };
  if (run.completed_at) return { error: "Run already completed" };

  const { count } = await supabase
    .from("practice_moves")
    .select("id", { count: "exact", head: true })
    .eq("practice_run_id", runId);

  const currentRound = count ?? 0;
  if (currentRound >= run.num_rounds) return { error: "All rounds complete" };

  const { data: existingMoves } = await supabase
    .from("practice_moves")
    .select("user_move, bot_move")
    .eq("practice_run_id", runId)
    .order("round_number");

  const myMoves: Move[] = (existingMoves ?? []).map((m) => m.user_move as Move);
  const opponentMoves: Move[] = (existingMoves ?? []).map((m) => m.bot_move as Move);

  const botMove = getNextMove(run.bot_strategy as BotStrategy, {
    myMoves: opponentMoves,
    opponentMoves: myMoves,
    currentRound,
  });

  const matrix = DEFAULT_GAME_CONFIG.payoffMatrix;
  const [userPoints, botPoints] = computePoints(userMove, botMove, {
    CC: matrix.CC as [number, number],
    CD: matrix.CD as [number, number],
    DC: matrix.DC as [number, number],
    DD: matrix.DD as [number, number],
  });

  const { error: moveError } = await supabase.from("practice_moves").insert({
    practice_run_id: runId,
    round_number: currentRound,
    user_move: userMove,
    bot_move: botMove,
    user_points: userPoints,
    bot_points: botPoints,
  });

  if (moveError) return { error: "Failed to save move" };

  const isLast = currentRound + 1 >= run.num_rounds;

  if (isLast) {
    const { data: allMoves } = await supabase
      .from("practice_moves")
      .select("user_points, bot_points")
      .eq("practice_run_id", runId);

    const totalUser = (allMoves ?? []).reduce((s, m) => s + m.user_points, userPoints);
    const totalBot = (allMoves ?? []).reduce((s, m) => s + m.bot_points, botPoints);

    await supabase
      .from("practice_runs")
      .update({
        completed_at: new Date().toISOString(),
        total_score_user: totalUser,
        total_score_bot: totalBot,
      })
      .eq("id", runId);
  }

  return { botMove, userPoints, botPoints, roundNumber: currentRound, isComplete: isLast };
}

export async function submitGuess(runId: string, guessedStrategy: BotStrategy) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthenticated" };

  const { data: run } = await supabase
    .from("practice_runs")
    .select("id, bot_strategy, completed_at, guessed_strategy")
    .eq("id", runId)
    .eq("user_id", user.id)
    .single();

  if (!run) return { error: "Run not found" };
  if (!run.completed_at) return { error: "Game not complete yet" };
  if (run.guessed_strategy) {
    return {
      correct: run.guessed_strategy === run.bot_strategy,
      actualStrategy: run.bot_strategy,
      alreadyGuessed: true,
    };
  }

  const correct = guessedStrategy === run.bot_strategy;
  await supabase
    .from("practice_runs")
    .update({ guessed_strategy: guessedStrategy, guess_correct: correct })
    .eq("id", runId);

  return { correct, actualStrategy: run.bot_strategy };
}

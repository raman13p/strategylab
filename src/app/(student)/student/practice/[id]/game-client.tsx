"use client";

import { useState, useTransition } from "react";
import { PrepareTab } from "./tabs/prepare-tab";
import { PlayTab } from "./tabs/play-tab";
import { ResultsTab } from "./tabs/results-tab";
import { submitMove, submitGuess } from "../actions";
import type { BotStrategy } from "@/lib/strategies";
import type { Move } from "@/lib/strategies/types";
import type { PayoffMatrix } from "@/config/game";

type Tab = "prepare" | "play" | "results";

interface RoundRecord {
  round: number;
  userMove: Move;
  botMove: Move;
  userPoints: number;
  botPoints: number;
}

interface Props {
  runId: string;
  numRounds: number;
  isComplete: boolean;
  totalScoreUser: number;
  totalScoreBot: number;
  revealedStrategy: string | null;
  guessedStrategy: string | null;
  guessCorrect: boolean | null;
  initialMoves: RoundRecord[];
  payoffMatrix: PayoffMatrix;
}

export function GameClient({
  runId,
  numRounds,
  isComplete: initialComplete,
  totalScoreUser: initialTotalUser,
  totalScoreBot: initialTotalBot,
  revealedStrategy: initialRevealedStrategy,
  guessedStrategy: initialGuessedStrategy,
  guessCorrect: initialGuessCorrect,
  initialMoves,
  payoffMatrix,
}: Props) {
  const [tab, setTab] = useState<Tab>(initialComplete ? "results" : "prepare");
  const [moves, setMoves] = useState<RoundRecord[]>(initialMoves);
  const [isComplete, setIsComplete] = useState(initialComplete);
  const [totalScoreUser, setTotalScoreUser] = useState(initialTotalUser);
  const [totalScoreBot, setTotalScoreBot] = useState(initialTotalBot);
  const [revealedStrategy, setRevealedStrategy] = useState<string | null>(initialRevealedStrategy);
  const [guessedStrategy, setGuessedStrategy] = useState<string | null>(initialGuessedStrategy);
  const [guessCorrect, setGuessCorrect] = useState<boolean | null>(initialGuessCorrect);
  const [pendingMove, setPendingMove] = useState<Move | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleMove(move: Move) {
    if (isPending || isComplete) return;
    setPendingMove(move);
    startTransition(async () => {
      const result = await submitMove(runId, move);
      if ("error" in result) {
        setPendingMove(null);
        return;
      }
      const newRecord: RoundRecord = {
        round: result.roundNumber,
        userMove: move,
        botMove: result.botMove as Move,
        userPoints: result.userPoints,
        botPoints: result.botPoints,
      };
      setMoves((prev) => [...prev, newRecord]);
      setPendingMove(null);
      if (result.isComplete) {
        setIsComplete(true);
        setTotalScoreUser((prev) => prev + result.userPoints);
        setTotalScoreBot((prev) => prev + result.botPoints);
        setTab("results");
      }
    });
  }

  async function handleGuess(strategy: BotStrategy) {
    if (guessedStrategy) return;
    startTransition(async () => {
      const result = await submitGuess(runId, strategy);
      if ("error" in result) return;
      setGuessedStrategy(strategy);
      setGuessCorrect(result.correct ?? null);
      if (result.actualStrategy) setRevealedStrategy(result.actualStrategy);
    });
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "prepare", label: "Prepare" },
    { id: "play", label: "Play" },
    { id: "results", label: "Results" },
  ];

  return (
    <div className="page-enter mx-auto max-w-2xl px-6 py-10">
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-border-subtle mb-8">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              if (t.id === "play" || t.id === "prepare") setTab(t.id);
              if (t.id === "results" && isComplete) setTab(t.id);
            }}
            disabled={t.id === "results" && !isComplete}
            className={[
              "px-4 py-2 text-body-sm -mb-px border-b-2 transition-colors",
              tab === t.id
                ? "border-brand-accent text-text-primary font-medium"
                : t.id === "results" && !isComplete
                ? "border-transparent text-text-tertiary cursor-not-allowed"
                : "border-transparent text-text-secondary hover:text-text-primary cursor-pointer",
            ].join(" ")}
          >
            {t.label}
          </button>
        ))}
        <div className="ml-auto flex items-center text-caption text-text-tertiary pb-2">
          {moves.length}/{numRounds} rounds
        </div>
      </div>

      {tab === "prepare" && (
        <PrepareTab
          payoffMatrix={payoffMatrix}
          onStart={() => setTab("play")}
        />
      )}

      {tab === "play" && (
        <PlayTab
          moves={moves}
          numRounds={numRounds}
          isComplete={isComplete}
          pendingMove={pendingMove}
          isPending={isPending}
          onMove={handleMove}
          payoffMatrix={payoffMatrix}
        />
      )}

      {tab === "results" && isComplete && (
        <ResultsTab
          moves={moves}
          totalScoreUser={totalScoreUser}
          totalScoreBot={totalScoreBot}
          revealedStrategy={revealedStrategy}
          guessedStrategy={guessedStrategy}
          guessCorrect={guessCorrect}
          isPending={isPending}
          onGuess={handleGuess}
        />
      )}
    </div>
  );
}

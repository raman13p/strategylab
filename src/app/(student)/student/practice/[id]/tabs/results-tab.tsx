"use client";

import { MoveHistory } from "@/components/game/move-history";
import { StrategyList } from "@/components/game/strategy-list";
import { STRATEGY_LABELS } from "@/config/game";
import type { Move } from "@/lib/strategies/types";
import type { BotStrategy } from "@/lib/strategies";
import Link from "next/link";

interface RoundRecord {
  round: number;
  userMove: Move;
  botMove: Move;
  userPoints: number;
  botPoints: number;
}

interface Props {
  moves: RoundRecord[];
  totalScoreUser: number;
  totalScoreBot: number;
  revealedStrategy: string | null;
  guessedStrategy: string | null;
  guessCorrect: boolean | null;
  isPending: boolean;
  onGuess: (strategy: BotStrategy) => void;
}

export function ResultsTab({
  moves,
  totalScoreUser,
  totalScoreBot,
  revealedStrategy,
  guessedStrategy,
  guessCorrect,
  isPending,
  onGuess,
}: Props) {
  const strategyLabel = revealedStrategy
    ? (STRATEGY_LABELS[revealedStrategy as BotStrategy]?.name ?? revealedStrategy)
    : null;

  return (
    <div className="space-y-8">
      {/* Scores */}
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-3">Final score</p>
        <div className="flex gap-6">
          <div className="rounded-md border border-border-default bg-surface px-5 py-4 text-center">
            <p className="text-display-sm font-display text-text-primary tabular-nums">
              {totalScoreUser}
            </p>
            <p className="text-caption text-text-tertiary mt-1">You</p>
          </div>
          <div className="rounded-md border border-border-subtle bg-surface-alt px-5 py-4 text-center">
            <p className="text-display-sm font-display text-text-secondary tabular-nums">
              {totalScoreBot}
            </p>
            <p className="text-caption text-text-tertiary mt-1">Bot</p>
          </div>
        </div>
      </div>

      {/* Strategy reveal */}
      {revealedStrategy && (
        <div
          className={[
            "rounded-md border px-4 py-3",
            guessCorrect === true
              ? "border-[#2d4a6b]/30 bg-[#2d4a6b]/5"
              : guessCorrect === false
              ? "border-[#8b2d2d]/30 bg-[#8b2d2d]/5"
              : "border-border-default bg-surface",
          ].join(" ")}
        >
          {guessCorrect === true && (
            <p className="text-body-sm text-text-primary mb-1 font-medium">Correct.</p>
          )}
          {guessCorrect === false && (
            <p className="text-body-sm text-text-primary mb-1 font-medium">
              Not quite — you guessed{" "}
              {guessedStrategy
                ? (STRATEGY_LABELS[guessedStrategy as BotStrategy]?.name ?? guessedStrategy)
                : "—"}
              .
            </p>
          )}
          <p className="text-body-sm text-text-secondary">
            The bot used <strong className="text-text-primary">{strategyLabel}</strong>.
          </p>
        </div>
      )}

      {/* Strategy guess (only if not yet guessed) */}
      {!guessedStrategy && !revealedStrategy && (
        <div>
          <p className="text-label text-text-tertiary uppercase tracking-widest mb-1">
            Your guess
          </p>
          <p className="text-body-sm text-text-secondary mb-3">
            Which strategy did the bot use?
          </p>
          <StrategyList
            eliminated={[]}
            guess={guessedStrategy as BotStrategy | null}
            onGuess={onGuess}
            disabled={isPending}
          />
        </div>
      )}

      {/* Move history */}
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">
          Round history
        </p>
        <MoveHistory rounds={moves} />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link
          href="/student/practice"
          className="rounded-md bg-brand-accent px-5 py-2 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
        >
          New game
        </Link>
        <Link
          href="/student"
          className="rounded-md border border-border-default px-5 py-2 text-body-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

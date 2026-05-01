"use client";

import { useState } from "react";
import { MoveIcon } from "@/components/game/move-icon";
import { MoveHistory } from "@/components/game/move-history";
import { StrategyList } from "@/components/game/strategy-list";
import { PayoffMatrixDisplay } from "@/components/game/payoff-matrix";
import type { Move } from "@/lib/strategies/types";
import type { BotStrategy } from "@/lib/strategies";
import type { PayoffMatrix } from "@/config/game";

interface RoundRecord {
  round: number;
  userMove: Move;
  botMove: Move;
  userPoints: number;
  botPoints: number;
}

interface Props {
  moves: RoundRecord[];
  numRounds: number;
  isComplete: boolean;
  pendingMove: Move | null;
  isPending: boolean;
  onMove: (move: Move) => void;
  payoffMatrix: PayoffMatrix;
}

export function PlayTab({ moves, numRounds, isComplete, pendingMove, isPending, onMove, payoffMatrix }: Props) {
  const [eliminated, setEliminated] = useState<BotStrategy[]>([]);

  const lastRound = moves[moves.length - 1];
  const currentRound = moves.length;

  function toggleEliminate(s: BotStrategy) {
    setEliminated((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  return (
    <div className="space-y-8">
      {/* Move buttons */}
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-3">
          Round {Math.min(currentRound + 1, numRounds)} of {numRounds}
        </p>

        {isComplete ? (
          <p className="text-body text-text-secondary">
            Game complete. Check the Results tab.
          </p>
        ) : (
          <div className="flex gap-4">
            <button
              onClick={() => onMove("cooperate")}
              disabled={isPending}
              className={[
                "flex items-center gap-2 rounded-md border px-5 py-3 text-body-sm font-medium transition-colors",
                pendingMove === "cooperate"
                  ? "border-[#2d4a6b] bg-[#2d4a6b]/10 text-text-primary"
                  : "border-border-default bg-surface text-text-primary hover:border-[#2d4a6b] hover:bg-[#2d4a6b]/5 cursor-pointer",
                isPending ? "opacity-50 cursor-not-allowed" : "",
              ].join(" ")}
            >
              <MoveIcon move="cooperate" size={24} />
              Cooperate
            </button>

            <button
              onClick={() => onMove("compete")}
              disabled={isPending}
              className={[
                "flex items-center gap-2 rounded-md border px-5 py-3 text-body-sm font-medium transition-colors",
                pendingMove === "compete"
                  ? "border-[#8b2d2d] bg-[#8b2d2d]/10 text-text-primary"
                  : "border-border-default bg-surface text-text-primary hover:border-[#8b2d2d] hover:bg-[#8b2d2d]/5 cursor-pointer",
                isPending ? "opacity-50 cursor-not-allowed" : "",
              ].join(" ")}
            >
              <MoveIcon move="compete" size={24} />
              Compete
            </button>
          </div>
        )}

        {lastRound && (
          <div className="mt-4 flex items-center gap-3 text-body-sm text-text-secondary">
            <span>Last round:</span>
            <MoveIcon move={lastRound.userMove} size={14} />
            <span className="text-text-tertiary">vs</span>
            <MoveIcon move={lastRound.botMove} size={14} />
            <span className="tabular-nums text-text-primary">
              +{lastRound.userPoints} pts
            </span>
          </div>
        )}
      </div>

      {/* Running payoff matrix */}
      <details>
        <summary className="text-body-sm text-text-secondary cursor-pointer hover:text-text-primary">
          Payoff matrix
        </summary>
        <div className="mt-3">
          <PayoffMatrixDisplay
            matrix={payoffMatrix}
            userMove={lastRound?.userMove}
            botMove={lastRound?.botMove}
          />
        </div>
      </details>

      {/* Move history */}
      {moves.length > 0 && (
        <div>
          <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">History</p>
          <MoveHistory rounds={moves} />
        </div>
      )}

      {/* Strategy elimination */}
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-1">
          Strategy tracker
        </p>
        <p className="text-caption text-text-tertiary mb-3">
          Tap to eliminate strategies that don&apos;t match the bot&apos;s behavior.
        </p>
        <StrategyList
          eliminated={eliminated}
          guess={null}
          onGuess={(s) => toggleEliminate(s)}
          disabled={false}
        />
      </div>
    </div>
  );
}

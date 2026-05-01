"use client";

import { STRATEGY_LABELS } from "@/config/game";
import type { BotStrategy } from "@/lib/strategies";

interface Props {
  eliminated: BotStrategy[];
  guess: BotStrategy | null;
  onGuess: (s: BotStrategy) => void;
  disabled?: boolean;
}

export function StrategyList({ eliminated, guess, onGuess, disabled }: Props) {
  const strategies = Object.keys(STRATEGY_LABELS) as BotStrategy[];

  return (
    <div className="space-y-1">
      <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">
        Identify the strategy
      </p>
      {strategies.map((s) => {
        const isEliminated = eliminated.includes(s);
        const isGuessed = guess === s;
        return (
          <button
            key={s}
            onClick={() => !isEliminated && !disabled && onGuess(s)}
            disabled={isEliminated || disabled}
            className={[
              "w-full text-left px-3 py-2 rounded-md border transition-colors text-body-sm",
              isEliminated
                ? "border-border-subtle text-text-tertiary line-through opacity-40 cursor-not-allowed"
                : isGuessed
                ? "border-brand-accent bg-brand-accent/10 text-text-primary"
                : "border-border-default text-text-primary hover:border-brand-accent hover:bg-surface-alt cursor-pointer",
            ].join(" ")}
          >
            <span className="font-medium">{STRATEGY_LABELS[s].name}</span>
            <span className="ml-2 text-text-tertiary">{STRATEGY_LABELS[s].description}</span>
          </button>
        );
      })}
    </div>
  );
}

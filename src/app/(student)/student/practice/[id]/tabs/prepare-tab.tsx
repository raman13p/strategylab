import { PayoffMatrixDisplay } from "@/components/game/payoff-matrix";
import type { PayoffMatrix } from "@/config/game";

interface Props {
  payoffMatrix: PayoffMatrix;
  onStart: () => void;
}

export function PrepareTab({ payoffMatrix, onStart }: Props) {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">How to play</p>
        <h2 className="font-display text-subheading text-text-primary mb-3">The payoff matrix</h2>
        <p className="text-body text-text-secondary mb-4">
          Each round you choose to <strong className="text-text-primary">Cooperate</strong> or{" "}
          <strong className="text-text-primary">Compete</strong>. Your score depends on both
          choices. The bot&apos;s strategy is hidden — try to identify it from the pattern of moves.
        </p>
        <PayoffMatrixDisplay matrix={payoffMatrix} />
      </div>

      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">After the game</p>
        <p className="text-body text-text-secondary">
          You will have one chance to guess the bot&apos;s strategy. Strategies can be eliminated as
          you observe the bot&apos;s behavior.
        </p>
      </div>

      <button
        onClick={onStart}
        className="rounded-md bg-brand-accent px-6 py-2.5 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
      >
        Start game
      </button>
    </div>
  );
}

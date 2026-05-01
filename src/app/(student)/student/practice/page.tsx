import { startPracticeRun } from "./actions";
import { SCENARIO_PRESETS, DEFAULT_GAME_CONFIG } from "@/config/game";

export const metadata = { title: "Practice — StrategyLab" };

export default function PracticePage() {
  return (
    <div className="page-enter mx-auto max-w-lg px-6 py-12">
      <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">Practice mode</p>
      <h1 className="font-display text-heading text-text-primary mb-1">Play against a bot</h1>
      <p className="text-body text-text-secondary mb-8">
        Choose a scenario and number of rounds. The bot&apos;s strategy will be revealed at the end.
      </p>

      <form action={startPracticeRun} className="space-y-6">
        <div>
          <label className="block text-body-sm font-medium text-text-primary mb-2">
            Scenario
          </label>
          <div className="space-y-2">
            {SCENARIO_PRESETS.map((s) => (
              <label key={s.id} className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="scenario"
                  value={s.id}
                  defaultChecked={s.id === "no_scenario"}
                  className="mt-0.5 accent-brand-accent"
                />
                <div>
                  <span className="text-body-sm font-medium text-text-primary group-hover:text-brand-accent transition-colors">
                    {s.name}
                  </span>
                  <span className="block text-caption text-text-tertiary">{s.description}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="numRounds" className="block text-body-sm font-medium text-text-primary mb-1">
            Number of rounds
          </label>
          <input
            id="numRounds"
            name="numRounds"
            type="number"
            min={1}
            max={20}
            defaultValue={DEFAULT_GAME_CONFIG.numRounds}
            className="w-24 rounded-md border border-border-default bg-surface px-3 py-1.5 text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
          <p className="mt-1 text-caption text-text-tertiary">1–20 rounds</p>
        </div>

        <button
          type="submit"
          className="rounded-md bg-brand-accent px-5 py-2 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
        >
          Start practice run
        </button>
      </form>
    </div>
  );
}

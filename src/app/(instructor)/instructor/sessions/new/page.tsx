import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createSession, createClass } from "../actions";
import { SCENARIO_PRESETS, DEFAULT_GAME_CONFIG } from "@/config/game";

export const metadata = { title: "New Session — StrategyLab" };

export default async function NewSessionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: classes } = await supabase
    .from("classes")
    .select("id, name, semester")
    .eq("instructor_id", user.id)
    .is("archived_at", null)
    .order("created_at", { ascending: false });

  const hasClasses = !!classes?.length;

  return (
    <div className="page-enter mx-auto max-w-lg px-6 py-10">
      <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">Play mode</p>
      <h1 className="font-display text-heading text-text-primary mb-6">New session</h1>

      {!hasClasses && (
        <div className="rounded-md border border-border-default bg-surface p-4 mb-8">
          <p className="text-body-sm text-text-secondary mb-3">
            You need a class before creating a session.
          </p>
          <form action={createClass} className="space-y-3">
            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1">
                Class name
              </label>
              <input
                name="name"
                required
                placeholder="MBA Negotiations 2026"
                className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1">
                Semester (optional)
              </label>
              <input
                name="semester"
                placeholder="Spring 2026"
                className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-brand-accent px-4 py-2 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
            >
              Create class and continue
            </button>
          </form>
        </div>
      )}

      {hasClasses && (
        <form action={createSession} className="space-y-6">
          <div>
            <label className="block text-body-sm font-medium text-text-primary mb-1">
              Class
            </label>
            <select
              name="class_id"
              required
              className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
            >
              {classes!.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.semester ? ` (${c.semester})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-body-sm font-medium text-text-primary mb-1">
              Session title
            </label>
            <input
              name="title"
              required
              placeholder="Week 3 — Cooperation game"
              className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1">
                Rounds
              </label>
              <input
                name="num_rounds"
                type="number"
                min={5}
                max={30}
                defaultValue={DEFAULT_GAME_CONFIG.numRounds}
                className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1">
                Seconds/round
              </label>
              <input
                name="round_seconds"
                type="number"
                min={15}
                max={90}
                defaultValue={DEFAULT_GAME_CONFIG.roundSeconds}
                className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1">
                Group size
              </label>
              <input
                name="group_size"
                type="number"
                min={3}
                max={6}
                defaultValue={DEFAULT_GAME_CONFIG.groupSize}
                className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
          </div>

          <div>
            <label className="block text-body-sm font-medium text-text-primary mb-1">
              Scoring mode
            </label>
            <div className="flex gap-4">
              {(["pairwise", "pooled"] as const).map((m) => (
                <label key={m} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="scoring_mode"
                    value={m}
                    defaultChecked={m === DEFAULT_GAME_CONFIG.scoringMode}
                    className="accent-brand-accent"
                  />
                  <span className="text-body-sm text-text-primary capitalize">{m}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-body-sm font-medium text-text-primary mb-1">
              Scenario (optional)
            </label>
            <select
              name="scenario_label"
              className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent mb-2"
            >
              <option value="">No scenario</option>
              {SCENARIO_PRESETS.filter((s) => s.id !== "no_scenario").map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <textarea
              name="scenario_description"
              placeholder="Optional: custom scenario description for students"
              rows={3}
              className="w-full rounded-md border border-border-default bg-surface px-3 py-1.5 text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="rounded-md bg-brand-accent px-5 py-2 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
            >
              Create session
            </button>
            <Link
              href="/instructor/sessions"
              className="rounded-md border border-border-default px-5 py-2 text-body-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

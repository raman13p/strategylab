"use client";

import { useState, useEffect, useCallback, useTransition } from "react";
import Link from "next/link";
import { MoveIcon } from "@/components/game/move-icon";
import { MoveHistory } from "@/components/game/move-history";
import { PayoffMatrixDisplay } from "@/components/game/payoff-matrix";
import type { SessionState, MoveChoice } from "@/lib/types/session";
import type { PayoffMatrix } from "@/lib/scoring/practice";

interface Props {
  sessionId: string;
  initialStatus: string;
  title: string;
  numRounds: number;
  roundSeconds: number;
  scoringMode: string;
  payoffMatrix: PayoffMatrix;
  scenarioLabel: string | null;
  scenarioDescription: string | null;
}

function useCountdown(deadlineAt: string | null) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!deadlineAt) { setSeconds(0); return; }
    function update() {
      const diff = Math.max(0, Math.floor((new Date(deadlineAt!).getTime() - Date.now()) / 1000));
      setSeconds(diff);
    }
    update();
    const t = setInterval(update, 500);
    return () => clearInterval(t);
  }, [deadlineAt]);
  return seconds;
}

export function GameClient({
  sessionId,
  initialStatus,
  title,
  numRounds,
  payoffMatrix,
  scenarioDescription,
}: Props) {
  const [state, setState] = useState<SessionState | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [pendingMove, setPendingMove] = useState<MoveChoice | null>(null);
  const [tab, setTab] = useState<"prepare" | "play" | "results">("prepare");

  const countdown = useCountdown(state?.currentRound?.deadline_at ?? null);

  const fetchState = useCallback(async () => {
    const res = await fetch(`/api/sessions/${sessionId}/state`).catch(() => null);
    if (res?.ok) {
      const data: SessionState = await res.json();
      setState(data);
      if (data.session.status === "active" && tab === "prepare") setTab("play");
      if (data.session.status === "completed") setTab("results");
    }
    setLoading(false);
  }, [sessionId, tab]);

  // Auto-advance if deadline passed
  const tryAdvance = useCallback(async () => {
    if (!state?.group?.id) return;
    const res = await fetch(`/api/sessions/${sessionId}/advance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ group_id: state.group.id }),
    }).catch(() => null);
    if (res?.ok) await fetchState();
  }, [sessionId, state?.group?.id, fetchState]);

  // Poll while active
  useEffect(() => {
    fetchState();
    if (initialStatus !== "active" && initialStatus !== "lobby") return;
    const t = setInterval(fetchState, 1500);
    return () => clearInterval(t);
  }, [fetchState, initialStatus]);

  // Trigger advance when countdown hits 0
  useEffect(() => {
    if (countdown === 0 && state?.currentRound && !state.currentRound.completed_at) {
      const timeout = setTimeout(tryAdvance, 500);
      return () => clearTimeout(timeout);
    }
  }, [countdown, state?.currentRound, tryAdvance]);

  async function handleMove(choice: MoveChoice) {
    if (isPending || pendingMove) return;
    setPendingMove(choice);
    startTransition(async () => {
      await fetch(`/api/sessions/${sessionId}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice }),
      });
      await fetchState();
      setPendingMove(null);
    });
  }

  if (loading) {
    return (
      <div className="page-enter mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="text-body text-text-tertiary">Loading session…</p>
      </div>
    );
  }

  const sessionStatus = state?.session.status ?? initialStatus;

  // Waiting for instructor to start
  if (sessionStatus === "lobby" || sessionStatus === "draft") {
    return (
      <div className="page-enter mx-auto max-w-lg px-6 py-16 text-center space-y-4">
        <p className="text-label text-text-tertiary uppercase tracking-widest">Waiting</p>
        <h1 className="font-display text-heading text-text-primary">{title}</h1>
        <p className="text-body text-text-secondary">
          Your instructor will start the session shortly. This page updates automatically.
        </p>
      </div>
    );
  }

  const isComplete = sessionStatus === "completed";
  const myLabel = state?.myParticipant?.anonymous_label ?? "";
  const currentRound = state?.currentRound;
  const hasSubmitted = !!currentRound?.myMove;
  const roundResults = state?.roundResults ?? [];

  // Convert round results to MoveHistory format (needs user + bot per round)
  // For play mode, we show the pairwise breakdown or just total score per round
  const historyRows = roundResults.map((r) => ({
    round: r.round_number - 1,
    userMove: ("cooperate" as MoveChoice),
    botMove: ("cooperate" as MoveChoice),
    userPoints: r.final_points,
    botPoints: 0,
  }));

  const tabs = [
    { id: "prepare" as const, label: "Prepare" },
    { id: "play" as const, label: "Play" },
    { id: "results" as const, label: "Results" },
  ];

  return (
    <div className="page-enter mx-auto max-w-2xl px-6 py-10">
      <p className="text-label text-text-tertiary uppercase tracking-widest mb-1">Play mode</p>
      <h1 className="font-display text-subheading text-text-primary mb-6">{title}</h1>

      {/* Tab bar */}
      <div className="flex gap-1 border-b border-border-subtle mb-8">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              if (t.id === "results" && !isComplete) return;
              setTab(t.id);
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
        {myLabel && (
          <div className="ml-auto flex items-center text-caption text-text-tertiary pb-2">
            {myLabel}
          </div>
        )}
      </div>

      {/* Prepare tab */}
      {tab === "prepare" && (
        <div className="space-y-6">
          {scenarioDescription && (
            <div className="rounded-md border border-border-default bg-surface-alt p-4">
              <p className="text-body-sm text-text-secondary">{scenarioDescription}</p>
            </div>
          )}
          <div>
            <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">Payoff matrix</p>
            <PayoffMatrixDisplay matrix={payoffMatrix} />
          </div>
          <p className="text-body-sm text-text-secondary">
            You are playing in a group of {state?.group?.participants.length ?? "?"} players.
            Each round, choose cooperate or compete simultaneously. Scores are based on everyone&apos;s choices.
          </p>
          <button
            onClick={() => setTab("play")}
            className="rounded-md bg-brand-accent px-5 py-2.5 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
          >
            Ready to play
          </button>
        </div>
      )}

      {/* Play tab */}
      {tab === "play" && (
        <div className="space-y-6">
          {!currentRound && !isComplete && (
            <p className="text-body text-text-secondary">
              Waiting for the next round to start…
            </p>
          )}

          {currentRound && !currentRound.completed_at && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-label text-text-tertiary uppercase tracking-widest">
                  Round {currentRound.round_number} of {numRounds}
                </p>
                <span className={[
                  "font-display text-display-sm tabular-nums",
                  countdown <= 5 ? "text-[#8b2d2d] dark:text-[#c46b6b]" : "text-text-primary",
                ].join(" ")}>
                  {countdown}s
                </span>
              </div>

              {!hasSubmitted ? (
                <div className="flex gap-4">
                  <button
                    onClick={() => handleMove("cooperate")}
                    disabled={isPending}
                    className={[
                      "flex items-center gap-2 rounded-md border px-5 py-3 text-body-sm font-medium transition-colors cursor-pointer",
                      pendingMove === "cooperate"
                        ? "border-[#2d4a6b] bg-[#2d4a6b]/10 text-text-primary"
                        : "border-border-default bg-surface text-text-primary hover:border-[#2d4a6b] hover:bg-[#2d4a6b]/5",
                      isPending ? "opacity-50 cursor-not-allowed" : "",
                    ].join(" ")}
                  >
                    <MoveIcon move="cooperate" size={24} />
                    Cooperate
                  </button>
                  <button
                    onClick={() => handleMove("compete")}
                    disabled={isPending}
                    className={[
                      "flex items-center gap-2 rounded-md border px-5 py-3 text-body-sm font-medium transition-colors cursor-pointer",
                      pendingMove === "compete"
                        ? "border-[#8b2d2d] bg-[#8b2d2d]/10 text-text-primary"
                        : "border-border-default bg-surface text-text-primary hover:border-[#8b2d2d] hover:bg-[#8b2d2d]/5",
                      isPending ? "opacity-50 cursor-not-allowed" : "",
                    ].join(" ")}
                  >
                    <MoveIcon move="compete" size={24} />
                    Compete
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-body-sm text-text-secondary">
                  <MoveIcon move={currentRound.myMove!} size={24} />
                  <span>Move submitted. Waiting for others…</span>
                </div>
              )}

              {/* Group submission status */}
              {state?.group && (
                <div className="flex gap-2 flex-wrap">
                  {state.group.participants.map((p) => (
                    <span
                      key={p.id}
                      className={[
                        "text-caption px-2 py-0.5 rounded-full border",
                        p.hasSubmitted
                          ? "border-[#2d4a6b]/30 text-[#2d4a6b] dark:text-[#6b8fc4] bg-[#2d4a6b]/5"
                          : "border-border-subtle text-text-tertiary",
                      ].join(" ")}
                    >
                      {p.anonymous_label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Round history */}
          {roundResults.length > 0 && (
            <div className="space-y-2">
              <p className="text-label text-text-tertiary uppercase tracking-widest">Score history</p>
              <div className="divide-y divide-border-subtle">
                {roundResults.map((r) => (
                  <div key={r.round_id} className="flex items-center justify-between py-2 text-body-sm">
                    <span className="text-text-tertiary">Round {r.round_number}</span>
                    <span className="tabular-nums text-text-primary font-medium">+{r.final_points} pts</span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-2 text-body-sm font-medium">
                  <span className="text-text-secondary">Total</span>
                  <span className="tabular-nums text-text-primary">{state?.totalScore ?? 0} pts</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results tab */}
      {tab === "results" && isComplete && (
        <div className="space-y-8">
          <div>
            <p className="text-label text-text-tertiary uppercase tracking-widest mb-3">Final score</p>
            <div className="inline-block rounded-md border border-border-default bg-surface px-6 py-4 text-center">
              <p className="font-display text-display-sm text-text-primary tabular-nums">
                {state?.totalScore ?? 0}
              </p>
              <p className="text-caption text-text-tertiary mt-1">Your total points</p>
            </div>
          </div>

          {roundResults.length > 0 && (
            <div>
              <p className="text-label text-text-tertiary uppercase tracking-widest mb-2">Round breakdown</p>
              <div className="divide-y divide-border-subtle">
                {roundResults.map((r) => (
                  <div key={r.round_id} className="flex items-center justify-between py-2 text-body-sm">
                    <span className="text-text-secondary">Round {r.round_number}</span>
                    <span className="tabular-nums text-text-primary">+{r.final_points} pts</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Link
              href="/student/sessions"
              className="rounded-md bg-brand-accent px-5 py-2 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
            >
              Back to sessions
            </Link>
            <Link
              href="/student"
              className="rounded-md border border-border-default px-5 py-2 text-body-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* Also show Payoff reference in play tab */}
      {tab === "play" && (
        <details className="mt-6">
          <summary className="text-body-sm text-text-secondary cursor-pointer hover:text-text-primary">
            Payoff matrix
          </summary>
          <div className="mt-3">
            <PayoffMatrixDisplay matrix={payoffMatrix} />
          </div>
        </details>
      )}
    </div>
  );
}

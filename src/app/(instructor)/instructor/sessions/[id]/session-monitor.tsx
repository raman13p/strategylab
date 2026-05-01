"use client";

import { useState, useTransition, useEffect, useCallback } from "react";
import { openLobby, startSession } from "../actions";
import type { PayoffMatrix } from "@/lib/scoring/practice";

interface Participant { id: string; anonymous_label: string; user_id: string | null; }
interface RoundInfo { id: string; round_number: number; deadline_at: string; completed_at: string | null; }

interface GroupDetail {
  id: string;
  group_number: number;
  participants: Participant[];
  currentRound: RoundInfo | null;
  submittedCount: number;
  completedRounds: number;
}

interface Props {
  sessionId: string;
  status: string;
  numRounds: number;
  roundSeconds: number;
  groupSize: number;
  scoringMode: string;
  payoffMatrix: PayoffMatrix;
  initialGroups: GroupDetail[];
}

export function SessionMonitor({
  sessionId,
  status: initialStatus,
  numRounds,
  initialGroups,
}: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [groups, setGroups] = useState<GroupDetail[]>(initialGroups);
  const [isPending, startTransition] = useTransition();
  const [advancingGroup, setAdvancingGroup] = useState<string | null>(null);

  const refreshGroups = useCallback(async () => {
    const res = await fetch(`/api/instructor/sessions/${sessionId}/groups`).catch(() => null);
    if (res?.ok) {
      const data = await res.json();
      if (data.groups) setGroups(data.groups);
      if (data.status) setStatus(data.status);
    }
  }, [sessionId]);

  useEffect(() => {
    if (status !== "active") return;
    const t = setInterval(refreshGroups, 3000);
    return () => clearInterval(t);
  }, [status, refreshGroups]);

  async function handleOpenLobby() {
    startTransition(async () => {
      await openLobby(sessionId);
      setStatus("lobby");
    });
  }

  async function handleStart() {
    startTransition(async () => {
      await startSession(sessionId);
      setStatus("active");
      await refreshGroups();
    });
  }

  async function handleAdvance(groupId: string, force = false) {
    setAdvancingGroup(groupId);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/advance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ group_id: groupId, force }),
      });
      const data = await res.json();
      if (data.complete) {
        await refreshGroups();
        setStatus("completed");
      } else {
        await refreshGroups();
      }
    } finally {
      setAdvancingGroup(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Status + controls */}
      <div className="flex items-center gap-4">
        <span className={[
          "text-caption px-2 py-0.5 rounded-full border",
          status === "active" ? "border-[#2d4a6b]/30 text-[#2d4a6b] dark:text-[#6b8fc4] bg-[#2d4a6b]/5" :
          status === "completed" ? "border-border-subtle text-text-tertiary" :
          "border-border-default text-text-secondary"
        ].join(" ")}>
          {status === "draft" ? "Draft" : status === "lobby" ? "Lobby open" : status === "active" ? "Active" : status === "completed" ? "Completed" : status}
        </span>

        {status === "draft" && (
          <button
            onClick={handleOpenLobby}
            disabled={isPending}
            className="rounded-md border border-border-default px-4 py-1.5 text-body-sm text-text-primary hover:bg-surface-alt transition-colors cursor-pointer disabled:opacity-50"
          >
            Open lobby
          </button>
        )}

        {(status === "lobby" || status === "draft") && (
          <button
            onClick={handleStart}
            disabled={isPending}
            className="rounded-md bg-brand-accent px-4 py-1.5 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
          >
            Start game
          </button>
        )}
      </div>

      {status === "lobby" && !groups.length && (
        <p className="text-body text-text-secondary">
          Lobby is open. Students can now see this session. Press Start to assign groups and begin.
        </p>
      )}

      {/* Groups grid */}
      {(status === "active" || status === "completed") && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((g) => {
            const roundProgress = g.completedRounds;
            const isAdvancing = advancingGroup === g.id;
            const hasOpenRound = !!g.currentRound;
            const allSubmitted = hasOpenRound && g.submittedCount >= g.participants.length;
            const deadlinePassed = hasOpenRound && new Date(g.currentRound!.deadline_at) < new Date();

            return (
              <div key={g.id} className="rounded-md border border-border-default bg-surface p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-body-sm font-medium text-text-primary">
                    Group {g.group_number}
                  </span>
                  <span className="text-caption text-text-tertiary tabular-nums">
                    {roundProgress}/{numRounds} rounds
                  </span>
                </div>

                <div className="space-y-1">
                  {g.participants.map((p) => (
                    <div key={p.id} className="flex items-center justify-between">
                      <span className="text-caption text-text-secondary">{p.anonymous_label}</span>
                    </div>
                  ))}
                </div>

                {hasOpenRound && (
                  <div className="border-t border-border-subtle pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-caption text-text-tertiary">
                        Round {g.currentRound!.round_number} — {g.submittedCount}/{g.participants.length} submitted
                      </span>
                    </div>
                    {(allSubmitted || deadlinePassed) && status !== "completed" && (
                      <button
                        onClick={() => handleAdvance(g.id, true)}
                        disabled={isAdvancing}
                        className="text-caption text-brand-accent hover:underline cursor-pointer disabled:opacity-50"
                      >
                        {isAdvancing ? "Advancing…" : "Advance round →"}
                      </button>
                    )}
                  </div>
                )}

                {!hasOpenRound && status === "active" && roundProgress >= numRounds && (
                  <p className="text-caption text-text-tertiary">Group complete</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {status === "completed" && (
        <p className="text-body text-text-secondary">Session complete. All rounds finished.</p>
      )}
    </div>
  );
}

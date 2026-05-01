import type { PayoffMatrix } from "./practice";
import { computePoints } from "./practice";
import type { MoveChoice, PairingResult } from "@/lib/types/session";

export interface GroupMove {
  participantId: string;
  anonymousLabel: string;
  choice: MoveChoice;
}

export interface ParticipantScore {
  participantId: string;
  basePoints: number;
  finalPoints: number;
  pairingResults: Record<string, PairingResult>; // keyed by opponent participantId
}

export function scorePairwise(
  moves: GroupMove[],
  matrix: PayoffMatrix,
  pointMultiplier: number = 1
): ParticipantScore[] {
  return moves.map((player) => {
    const pairingResults: Record<string, PairingResult> = {};
    let basePoints = 0;

    for (const opponent of moves) {
      if (opponent.participantId === player.participantId) continue;
      const [myPts] = computePoints(player.choice, opponent.choice, matrix);
      basePoints += myPts;
      pairingResults[opponent.participantId] = {
        opponent_label: opponent.anonymousLabel,
        my_choice: player.choice,
        their_choice: opponent.choice,
        points: myPts,
      };
    }

    return {
      participantId: player.participantId,
      basePoints,
      finalPoints: Math.round(basePoints * pointMultiplier),
      pairingResults,
    };
  });
}

export function scorePooled(
  moves: GroupMove[],
  matrix: PayoffMatrix,
  pointMultiplier: number = 1
): ParticipantScore[] {
  return moves.map((player) => {
    const pairingResults: Record<string, PairingResult> = {};
    let basePoints = 0;

    for (const opponent of moves) {
      if (opponent.participantId === player.participantId) continue;
      const [myPts] = computePoints(player.choice, opponent.choice, matrix);
      basePoints += myPts;
      pairingResults[opponent.participantId] = {
        opponent_label: opponent.anonymousLabel,
        my_choice: player.choice,
        their_choice: opponent.choice,
        points: myPts,
      };
    }

    return {
      participantId: player.participantId,
      basePoints,
      finalPoints: Math.round(basePoints * pointMultiplier),
      pairingResults,
    };
  });
}

export function scoreRound(
  moves: GroupMove[],
  matrix: PayoffMatrix,
  scoringMode: "pairwise" | "pooled",
  pointMultiplier: number = 1
): ParticipantScore[] {
  if (scoringMode === "pooled") return scorePooled(moves, matrix, pointMultiplier);
  return scorePairwise(moves, matrix, pointMultiplier);
}

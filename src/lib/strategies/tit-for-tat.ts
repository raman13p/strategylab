import type { Strategy } from "./types";

export const titForTat: Strategy = ({ opponentMoves, currentRound }) => {
  if (currentRound === 0) return "cooperate";
  return opponentMoves[currentRound - 1];
};

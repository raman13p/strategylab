import type { Strategy } from "./types";

// Defects until opponent cooperates twice in a row, then forgives.
export const grudge: Strategy = ({ opponentMoves }) => {
  if (!opponentMoves.includes("compete")) return "cooperate";

  const last = opponentMoves.length;
  if (
    last >= 2 &&
    opponentMoves[last - 1] === "cooperate" &&
    opponentMoves[last - 2] === "cooperate"
  ) {
    return "cooperate";
  }
  return "compete";
};

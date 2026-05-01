import type { Strategy } from "./types";

// Competes until opponent cooperates twice in a row; then cooperates until two consecutive defects.
export const slowToTrust: Strategy = ({ opponentMoves }) => {
  const len = opponentMoves.length;
  if (len < 2) return "compete";

  const last2 = opponentMoves.slice(-2);

  if (last2[0] === "cooperate" && last2[1] === "cooperate") return "cooperate";
  if (last2[0] === "compete" && last2[1] === "compete") return "compete";

  // Mixed — find most recent identical pair
  for (let i = len - 2; i >= 0; i--) {
    if (opponentMoves[i] === opponentMoves[i + 1]) {
      return opponentMoves[i] === "cooperate" ? "cooperate" : "compete";
    }
  }
  return "compete";
};

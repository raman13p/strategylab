import type { Strategy } from "./types";

// Cooperates until opponent defects twice in a row; then defects until two consecutive cooperations.
export const slowToAnger: Strategy = ({ opponentMoves }) => {
  const len = opponentMoves.length;
  if (len < 2) return "cooperate";

  const last2 = opponentMoves.slice(-2);

  if (last2[0] === "compete" && last2[1] === "compete") return "compete";
  if (last2[0] === "cooperate" && last2[1] === "cooperate") return "cooperate";

  // Mixed last two — look further back to determine current mode
  // Find the most recent pair of identical moves
  for (let i = len - 2; i >= 0; i--) {
    if (opponentMoves[i] === opponentMoves[i + 1]) {
      return opponentMoves[i] === "compete" ? "compete" : "cooperate";
    }
  }
  return "cooperate";
};

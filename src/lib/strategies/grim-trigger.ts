import type { Strategy } from "./types";

export const grimTrigger: Strategy = ({ opponentMoves }) => {
  if (opponentMoves.includes("compete")) return "compete";
  return "cooperate";
};

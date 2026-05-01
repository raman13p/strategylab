import type { Move } from "@/lib/strategies/types";

export interface PayoffMatrix {
  CC: [number, number]; // both cooperate
  CD: [number, number]; // user cooperates, bot competes
  DC: [number, number]; // user competes, bot cooperates
  DD: [number, number]; // both compete
}

export const DEFAULT_MATRIX: PayoffMatrix = {
  CC: [3, 3],
  CD: [0, 5],
  DC: [5, 0],
  DD: [1, 1],
};

export function computePoints(
  userMove: Move,
  botMove: Move,
  matrix: PayoffMatrix = DEFAULT_MATRIX
): [number, number] {
  if (userMove === "cooperate" && botMove === "cooperate") return matrix.CC;
  if (userMove === "cooperate" && botMove === "compete") return matrix.CD;
  if (userMove === "compete" && botMove === "cooperate") return matrix.DC;
  return matrix.DD;
}

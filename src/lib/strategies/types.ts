export type Move = "cooperate" | "compete";

export interface MoveContext {
  myMoves: Move[];
  opponentMoves: Move[];
  currentRound: number; // 0-indexed
}

export type Strategy = (ctx: MoveContext) => Move;

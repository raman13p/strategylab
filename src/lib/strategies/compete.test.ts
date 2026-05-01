import { describe, it, expect } from "vitest";
import { compete } from "./compete";

describe("compete", () => {
  it("always competes on round 0", () => {
    expect(compete({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("compete");
  });

  it("always competes regardless of opponent history", () => {
    expect(
      compete({ myMoves: ["cooperate"], opponentMoves: ["cooperate"], currentRound: 1 })
    ).toBe("compete");
  });
});

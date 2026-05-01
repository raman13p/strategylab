import { describe, it, expect } from "vitest";
import { cooperate } from "./cooperate";

describe("cooperate", () => {
  it("always cooperates on round 0", () => {
    expect(cooperate({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("cooperate");
  });

  it("always cooperates regardless of opponent history", () => {
    expect(
      cooperate({ myMoves: ["cooperate"], opponentMoves: ["compete"], currentRound: 1 })
    ).toBe("cooperate");
    expect(
      cooperate({
        myMoves: ["compete", "compete"],
        opponentMoves: ["compete", "compete"],
        currentRound: 2,
      })
    ).toBe("cooperate");
  });
});

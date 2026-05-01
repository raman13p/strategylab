import { describe, it, expect } from "vitest";
import { grimTrigger } from "./grim-trigger";

describe("grimTrigger", () => {
  it("cooperates when opponent has always cooperated", () => {
    expect(grimTrigger({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("cooperate");
    expect(
      grimTrigger({
        myMoves: ["cooperate", "cooperate"],
        opponentMoves: ["cooperate", "cooperate"],
        currentRound: 2,
      })
    ).toBe("cooperate");
  });

  it("defects forever once opponent defects once", () => {
    expect(
      grimTrigger({
        myMoves: ["cooperate"],
        opponentMoves: ["compete"],
        currentRound: 1,
      })
    ).toBe("compete");

    expect(
      grimTrigger({
        myMoves: ["cooperate", "compete", "compete"],
        opponentMoves: ["compete", "cooperate", "cooperate"],
        currentRound: 3,
      })
    ).toBe("compete");
  });
});

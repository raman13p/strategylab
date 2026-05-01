import { describe, it, expect } from "vitest";
import { slowToAnger } from "./slow-to-anger";

describe("slowToAnger", () => {
  it("cooperates on first two rounds", () => {
    expect(slowToAnger({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("cooperate");
    expect(
      slowToAnger({ myMoves: ["cooperate"], opponentMoves: ["compete"], currentRound: 1 })
    ).toBe("cooperate");
  });

  it("cooperates after single defect", () => {
    expect(
      slowToAnger({
        myMoves: ["cooperate", "cooperate"],
        opponentMoves: ["cooperate", "compete"],
        currentRound: 2,
      })
    ).toBe("cooperate");
  });

  it("defects after two consecutive opponent defects", () => {
    expect(
      slowToAnger({
        myMoves: ["cooperate", "cooperate"],
        opponentMoves: ["compete", "compete"],
        currentRound: 2,
      })
    ).toBe("compete");
  });

  it("returns to cooperate after two consecutive opponent cooperates", () => {
    expect(
      slowToAnger({
        myMoves: ["cooperate", "cooperate", "compete"],
        opponentMoves: ["compete", "cooperate", "cooperate"],
        currentRound: 3,
      })
    ).toBe("cooperate");
  });
});

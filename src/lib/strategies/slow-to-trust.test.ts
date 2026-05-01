import { describe, it, expect } from "vitest";
import { slowToTrust } from "./slow-to-trust";

describe("slowToTrust", () => {
  it("competes on first two rounds", () => {
    expect(slowToTrust({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("compete");
    expect(
      slowToTrust({ myMoves: ["compete"], opponentMoves: ["cooperate"], currentRound: 1 })
    ).toBe("compete");
  });

  it("competes after single cooperation from opponent", () => {
    expect(
      slowToTrust({
        myMoves: ["compete", "compete"],
        opponentMoves: ["compete", "cooperate"],
        currentRound: 2,
      })
    ).toBe("compete");
  });

  it("cooperates after two consecutive opponent cooperations", () => {
    expect(
      slowToTrust({
        myMoves: ["compete", "compete"],
        opponentMoves: ["cooperate", "cooperate"],
        currentRound: 2,
      })
    ).toBe("cooperate");
  });

  it("returns to compete after two consecutive opponent defects", () => {
    expect(
      slowToTrust({
        myMoves: ["compete", "cooperate", "cooperate"],
        opponentMoves: ["cooperate", "cooperate", "compete"],
        currentRound: 3,
      })
    ).toBe("cooperate");
    expect(
      slowToTrust({
        myMoves: ["compete", "cooperate", "cooperate", "compete"],
        opponentMoves: ["cooperate", "cooperate", "compete", "compete"],
        currentRound: 4,
      })
    ).toBe("compete");
  });
});

import { describe, it, expect } from "vitest";
import { grudge } from "./grudge";

describe("grudge", () => {
  it("cooperates when opponent has never defected", () => {
    expect(grudge({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("cooperate");
    expect(
      grudge({
        myMoves: ["cooperate"],
        opponentMoves: ["cooperate"],
        currentRound: 1,
      })
    ).toBe("cooperate");
  });

  it("defects after first opponent defect", () => {
    expect(
      grudge({ myMoves: ["cooperate"], opponentMoves: ["compete"], currentRound: 1 })
    ).toBe("compete");
  });

  it("keeps defecting until two consecutive cooperations from opponent", () => {
    expect(
      grudge({
        myMoves: ["cooperate", "compete"],
        opponentMoves: ["compete", "cooperate"],
        currentRound: 2,
      })
    ).toBe("compete");
  });

  it("forgives after two consecutive cooperations from opponent", () => {
    expect(
      grudge({
        myMoves: ["cooperate", "compete", "compete"],
        opponentMoves: ["compete", "cooperate", "cooperate"],
        currentRound: 3,
      })
    ).toBe("cooperate");
  });

  it("triggers again if opponent defects after forgiveness", () => {
    expect(
      grudge({
        myMoves: ["cooperate", "compete", "compete", "cooperate"],
        opponentMoves: ["compete", "cooperate", "cooperate", "compete"],
        currentRound: 4,
      })
    ).toBe("compete");
  });
});

import { describe, it, expect } from "vitest";
import { titForTat } from "./tit-for-tat";

describe("titForTat", () => {
  it("cooperates on round 0", () => {
    expect(titForTat({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("cooperate");
  });

  it("mirrors opponent's last move", () => {
    expect(
      titForTat({ myMoves: ["cooperate"], opponentMoves: ["compete"], currentRound: 1 })
    ).toBe("compete");
    expect(
      titForTat({ myMoves: ["cooperate"], opponentMoves: ["cooperate"], currentRound: 1 })
    ).toBe("cooperate");
  });

  it("forgives after opponent cooperates again", () => {
    expect(
      titForTat({
        myMoves: ["cooperate", "compete"],
        opponentMoves: ["compete", "cooperate"],
        currentRound: 2,
      })
    ).toBe("cooperate");
  });
});

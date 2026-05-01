import { describe, it, expect } from "vitest";
import { makeRandom } from "./random";

describe("random", () => {
  it("cooperates when rng < 0.5", () => {
    const r = makeRandom(() => 0.4);
    expect(r({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("cooperate");
  });

  it("competes when rng >= 0.5", () => {
    const r = makeRandom(() => 0.5);
    expect(r({ myMoves: [], opponentMoves: [], currentRound: 0 })).toBe("compete");
  });

  it("produces both outcomes over many rolls", () => {
    let i = 0;
    const r = makeRandom(() => (i++ % 2 === 0 ? 0.3 : 0.7));
    const results = Array.from({ length: 10 }, (_, round) =>
      r({ myMoves: [], opponentMoves: [], currentRound: round })
    );
    expect(results).toContain("cooperate");
    expect(results).toContain("compete");
  });
});

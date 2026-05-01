import { describe, it, expect } from "vitest";
import { scorePairwise, scorePooled } from "./play";
import { DEFAULT_MATRIX } from "./practice";

const players = [
  { participantId: "a", anonymousLabel: "Player A", choice: "cooperate" as const },
  { participantId: "b", anonymousLabel: "Player B", choice: "cooperate" as const },
  { participantId: "c", anonymousLabel: "Player C", choice: "compete" as const },
  { participantId: "d", anonymousLabel: "Player D", choice: "compete" as const },
];

describe("scorePairwise", () => {
  it("all cooperate → each player gets 3 per opponent × 3 opponents = 9", () => {
    const allCooperate = players.map((p) => ({ ...p, choice: "cooperate" as const }));
    const results = scorePairwise(allCooperate, DEFAULT_MATRIX);
    for (const r of results) {
      expect(r.basePoints).toBe(9);
      expect(r.finalPoints).toBe(9);
    }
  });

  it("all compete → each player gets 1 per opponent × 3 = 3", () => {
    const allCompete = players.map((p) => ({ ...p, choice: "compete" as const }));
    const results = scorePairwise(allCompete, DEFAULT_MATRIX);
    for (const r of results) {
      expect(r.basePoints).toBe(3);
    }
  });

  it("mixed: cooperators get 0 from defectors, defectors get 5 from cooperators", () => {
    const results = scorePairwise(players, DEFAULT_MATRIX);

    // Player A cooperates: vs B(cooperate)=3, vs C(compete)=0, vs D(compete)=0 → 3
    expect(results.find((r) => r.participantId === "a")?.basePoints).toBe(3);
    // Player C competes: vs A(cooperate)=5, vs B(cooperate)=5, vs D(compete)=1 → 11
    expect(results.find((r) => r.participantId === "c")?.basePoints).toBe(11);
  });

  it("applies point multiplier", () => {
    const allCooperate = players.map((p) => ({ ...p, choice: "cooperate" as const }));
    const results = scorePairwise(allCooperate, DEFAULT_MATRIX, 2);
    for (const r of results) {
      expect(r.finalPoints).toBe(18);
    }
  });

  it("records pairwise breakdown per opponent", () => {
    const results = scorePairwise(players, DEFAULT_MATRIX);
    const a = results.find((r) => r.participantId === "a")!;
    expect(Object.keys(a.pairingResults)).toHaveLength(3);
    expect(a.pairingResults["b"].their_choice).toBe("cooperate");
    expect(a.pairingResults["c"].their_choice).toBe("compete");
  });
});

describe("scorePooled", () => {
  it("matches pairwise formula (same calculation method)", () => {
    const pairwise = scorePairwise(players, DEFAULT_MATRIX);
    const pooled = scorePooled(players, DEFAULT_MATRIX);
    for (let i = 0; i < pairwise.length; i++) {
      expect(pooled[i].basePoints).toBe(pairwise[i].basePoints);
    }
  });
});

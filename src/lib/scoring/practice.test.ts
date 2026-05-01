import { describe, it, expect } from "vitest";
import { computePoints, DEFAULT_MATRIX } from "./practice";

describe("computePoints", () => {
  it("CC → [3, 3]", () => {
    expect(computePoints("cooperate", "cooperate")).toEqual([3, 3]);
  });

  it("CD → [0, 5] (user cooperated, bot competed)", () => {
    expect(computePoints("cooperate", "compete")).toEqual([0, 5]);
  });

  it("DC → [5, 0] (user competed, bot cooperated)", () => {
    expect(computePoints("compete", "cooperate")).toEqual([5, 0]);
  });

  it("DD → [1, 1]", () => {
    expect(computePoints("compete", "compete")).toEqual([1, 1]);
  });

  it("respects custom payoff matrix", () => {
    const custom: import("./practice").PayoffMatrix = { CC: [4, 4], CD: [0, 6], DC: [6, 0], DD: [2, 2] };
    expect(computePoints("cooperate", "cooperate", custom)).toEqual([4, 4]);
    expect(computePoints("compete", "compete", custom)).toEqual([2, 2]);
  });

  it("uses DEFAULT_MATRIX when none supplied", () => {
    expect(computePoints("cooperate", "cooperate")).toEqual(DEFAULT_MATRIX.CC);
  });
});

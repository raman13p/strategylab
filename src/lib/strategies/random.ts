import type { Strategy } from "./types";

export function makeRandom(rng: () => number = Math.random): Strategy {
  return () => (rng() < 0.5 ? "cooperate" : "compete");
}

export const random: Strategy = makeRandom();

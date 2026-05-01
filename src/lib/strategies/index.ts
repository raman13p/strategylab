import type { MoveContext, Move } from "./types";
import { cooperate } from "./cooperate";
import { compete } from "./compete";
import { titForTat } from "./tit-for-tat";
import { grimTrigger } from "./grim-trigger";
import { grudge } from "./grudge";
import { random } from "./random";
import { slowToAnger } from "./slow-to-anger";
import { slowToTrust } from "./slow-to-trust";

export type BotStrategy =
  | "cooperate"
  | "compete"
  | "tit_for_tat"
  | "grim_trigger"
  | "grudge"
  | "random"
  | "slow_to_anger"
  | "slow_to_trust";

const STRATEGY_MAP: Record<BotStrategy, (ctx: MoveContext) => Move> = {
  cooperate,
  compete,
  tit_for_tat: titForTat,
  grim_trigger: grimTrigger,
  grudge,
  random,
  slow_to_anger: slowToAnger,
  slow_to_trust: slowToTrust,
};

export function getNextMove(strategy: BotStrategy, ctx: MoveContext): Move {
  return STRATEGY_MAP[strategy](ctx);
}

export type { Move, MoveContext };

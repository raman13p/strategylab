// Default game configuration and display labels.
// All values match the defaults in the DB schema.

export interface PayoffMatrix {
  CC: [number, number];
  CD: [number, number];
  DC: [number, number];
  DD: [number, number];
}

export type BotStrategy =
  | "cooperate"
  | "compete"
  | "tit_for_tat"
  | "grudge"
  | "grim_trigger"
  | "random"
  | "slow_to_anger"
  | "slow_to_trust";

export type ScoringMode = "pooled" | "pairwise";
export type MoveChoice = "cooperate" | "compete";

export const DEFAULT_GAME_CONFIG = {
  numRounds: 10,
  roundSeconds: 30,
  groupSize: 4,
  bonusRoundsEnabled: false,
  bonusRounds: 2,
  bonusMultiplier: 2.0,
  scoringMode: "pairwise" as ScoringMode,
  payoffMatrix: {
    CC: [3, 3],
    CD: [0, 5],
    DC: [5, 0],
    DD: [1, 1],
  } as PayoffMatrix,
  defaultMoveOnTimeout: "compete" as MoveChoice,
  revealIdentities: false,
} as const;

export const STRATEGY_LABELS: Record<
  BotStrategy,
  { name: string; description: string }
> = {
  cooperate: {
    name: "Cooperate",
    description: "Always cooperates.",
  },
  compete: {
    name: "Compete",
    description: "Always competes.",
  },
  tit_for_tat: {
    name: "Tit for tat",
    description: "Cooperates first, then mirrors the opponent's previous move.",
  },
  grudge: {
    name: "Grudge",
    description:
      "Cooperates until the opponent competes, then cooperates again only after two consecutive cooperative moves.",
  },
  grim_trigger: {
    name: "Grim trigger",
    description:
      "Cooperates until the opponent competes once, then competes permanently.",
  },
  random: {
    name: "Random",
    description: "Chooses cooperate or compete with equal probability each round.",
  },
  slow_to_anger: {
    name: "Slow to anger",
    description: "Cooperates until the opponent competes twice in a row.",
  },
  slow_to_trust: {
    name: "Slow to trust",
    description:
      "Competes until the opponent cooperates twice in a row, then cooperates.",
  },
};

export const SCENARIO_PRESETS = [
  {
    id: "no_scenario",
    name: "No scenario",
    description: "Pure abstract game. Cooperate or compete.",
    flavor: null,
  },
  {
    id: "duopoly",
    name: "Two competing firms",
    description:
      "Two firms in the same market. Cooperate = sustain prices. Compete = undercut.",
    flavor:
      "You are one of two firms in a small market. Each round you decide whether to maintain prices (cooperate) or undercut your rival (compete). Sustained cooperation grows the market for both; mutual undercutting shrinks it.",
  },
  {
    id: "research_partners",
    name: "Research partnership",
    description:
      "Joint research project. Cooperate = share findings. Compete = withhold.",
    flavor:
      "You and a counterpart are running parallel research projects with shared infrastructure. Each round you choose whether to share findings (cooperate) or keep results private (compete) to gain a competitive advantage.",
  },
  {
    id: "supply_chain",
    name: "Supplier negotiation",
    description:
      "Long-term supplier relationship. Cooperate = transparent pricing. Compete = squeeze.",
    flavor:
      "You are negotiating with a long-term supplier. Each round represents a contract renewal. Cooperate means transparent, fair pricing; compete means leveraging power for short-term gain.",
  },
] as const;

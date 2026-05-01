import type { PayoffMatrix } from "@/lib/scoring/practice";

export type { PayoffMatrix };
export type MoveChoice = "cooperate" | "compete";
export type ScoringMode = "pairwise" | "pooled";
export type SessionStatus = "draft" | "lobby" | "active" | "completed" | "cancelled";

export interface ParticipantInfo {
  id: string;
  anonymous_label: string;
  hasSubmitted: boolean;
}

export interface GroupState {
  id: string;
  group_number: number;
  participants: ParticipantInfo[];
}

export interface RoundState {
  id: string;
  round_number: number;
  deadline_at: string;
  completed_at: string | null;
  is_bonus: boolean;
  point_multiplier: number;
  myMove: MoveChoice | null;
}

export interface RoundResultSummary {
  round_id: string;
  round_number: number;
  my_points: number;
  final_points: number;
  pairwise_breakdown: Record<string, PairingResult> | null;
}

export interface PairingResult {
  opponent_label: string;
  my_choice: MoveChoice;
  their_choice: MoveChoice;
  points: number;
}

export interface SessionState {
  session: {
    id: string;
    title: string;
    status: SessionStatus;
    num_rounds: number;
    round_seconds: number;
    scoring_mode: ScoringMode;
    payoff_matrix: PayoffMatrix;
    reveal_identities: boolean;
    scenario_description: string | null;
    scenario_label: string | null;
  };
  myParticipant: { id: string; anonymous_label: string; group_id: string } | null;
  group: GroupState | null;
  currentRound: RoundState | null;
  roundResults: RoundResultSummary[];
  totalScore: number;
}

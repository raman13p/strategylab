export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      chat_messages: {
        Row: {
          group_id: string
          id: string
          message: string
          participant_id: string
          round_id: string | null
          sent_at: string
        }
        Insert: {
          group_id: string
          id?: string
          message: string
          participant_id: string
          round_id?: string | null
          sent_at?: string
        }
        Update: {
          group_id?: string
          id?: string
          message?: string
          participant_id?: string
          round_id?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "rounds"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          archived_at: string | null
          created_at: string
          description: string | null
          id: string
          instructor_id: string
          name: string
          semester: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          instructor_id: string
          name: string
          semester?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          instructor_id?: string
          name?: string
          semester?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "classes_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          class_id: string
          enrolled_at: string
          user_id: string
        }
        Insert: {
          class_id: string
          enrolled_at?: string
          user_id: string
        }
        Update: {
          class_id?: string
          enrolled_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          group_number: number
          id: string
          session_id: string
        }
        Insert: {
          created_at?: string
          group_number: number
          id?: string
          session_id: string
        }
        Update: {
          created_at?: string
          group_number?: number
          id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          class_id: string
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          token: string
        }
        Insert: {
          accepted_at?: string | null
          class_id: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          token: string
        }
        Update: {
          accepted_at?: string | null
          class_id?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      moves: {
        Row: {
          choice: Database["public"]["Enums"]["move_choice"]
          id: string
          participant_id: string
          round_id: string
          submitted_at: string
          was_timeout: boolean
        }
        Insert: {
          choice: Database["public"]["Enums"]["move_choice"]
          id?: string
          participant_id: string
          round_id: string
          submitted_at?: string
          was_timeout?: boolean
        }
        Update: {
          choice?: Database["public"]["Enums"]["move_choice"]
          id?: string
          participant_id?: string
          round_id?: string
          submitted_at?: string
          was_timeout?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "moves_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moves_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "rounds"
            referencedColumns: ["id"]
          },
        ]
      }
      participants: {
        Row: {
          anonymous_label: string
          bot_strategy: Database["public"]["Enums"]["bot_strategy"] | null
          group_id: string
          id: string
          joined_at: string
          user_id: string | null
        }
        Insert: {
          anonymous_label: string
          bot_strategy?: Database["public"]["Enums"]["bot_strategy"] | null
          group_id: string
          id?: string
          joined_at?: string
          user_id?: string | null
        }
        Update: {
          anonymous_label?: string
          bot_strategy?: Database["public"]["Enums"]["bot_strategy"] | null
          group_id?: string
          id?: string
          joined_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "participants_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_moves: {
        Row: {
          bot_move: Database["public"]["Enums"]["move_choice"]
          bot_points: number
          id: string
          played_at: string
          practice_run_id: string
          round_number: number
          user_move: Database["public"]["Enums"]["move_choice"]
          user_points: number
        }
        Insert: {
          bot_move: Database["public"]["Enums"]["move_choice"]
          bot_points: number
          id?: string
          played_at?: string
          practice_run_id: string
          round_number: number
          user_move: Database["public"]["Enums"]["move_choice"]
          user_points: number
        }
        Update: {
          bot_move?: Database["public"]["Enums"]["move_choice"]
          bot_points?: number
          id?: string
          played_at?: string
          practice_run_id?: string
          round_number?: number
          user_move?: Database["public"]["Enums"]["move_choice"]
          user_points?: number
        }
        Relationships: [
          {
            foreignKeyName: "practice_moves_practice_run_id_fkey"
            columns: ["practice_run_id"]
            isOneToOne: false
            referencedRelation: "practice_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_runs: {
        Row: {
          bot_strategy: Database["public"]["Enums"]["bot_strategy"]
          completed_at: string | null
          guess_correct: boolean | null
          guessed_strategy: Database["public"]["Enums"]["bot_strategy"] | null
          id: string
          num_rounds: number
          session_id: string | null
          started_at: string
          total_score_bot: number
          total_score_user: number
          user_id: string
        }
        Insert: {
          bot_strategy: Database["public"]["Enums"]["bot_strategy"]
          completed_at?: string | null
          guess_correct?: boolean | null
          guessed_strategy?: Database["public"]["Enums"]["bot_strategy"] | null
          id?: string
          num_rounds: number
          session_id?: string | null
          started_at?: string
          total_score_bot?: number
          total_score_user?: number
          user_id: string
        }
        Update: {
          bot_strategy?: Database["public"]["Enums"]["bot_strategy"]
          completed_at?: string | null
          guess_correct?: boolean | null
          guessed_strategy?: Database["public"]["Enums"]["bot_strategy"] | null
          id?: string
          num_rounds?: number
          session_id?: string | null
          started_at?: string
          total_score_bot?: number
          total_score_user?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_runs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      round_results: {
        Row: {
          base_points: number
          final_points: number
          id: string
          pairwise_breakdown: Json | null
          participant_id: string
          round_id: string
        }
        Insert: {
          base_points: number
          final_points: number
          id?: string
          pairwise_breakdown?: Json | null
          participant_id: string
          round_id: string
        }
        Update: {
          base_points?: number
          final_points?: number
          id?: string
          pairwise_breakdown?: Json | null
          participant_id?: string
          round_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "round_results_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "round_results_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "rounds"
            referencedColumns: ["id"]
          },
        ]
      }
      rounds: {
        Row: {
          completed_at: string | null
          deadline_at: string
          group_id: string
          id: string
          is_bonus: boolean
          point_multiplier: number
          round_number: number
          session_id: string
          started_at: string
        }
        Insert: {
          completed_at?: string | null
          deadline_at: string
          group_id: string
          id?: string
          is_bonus?: boolean
          point_multiplier?: number
          round_number: number
          session_id: string
          started_at?: string
        }
        Update: {
          completed_at?: string | null
          deadline_at?: string
          group_id?: string
          id?: string
          is_bonus?: boolean
          point_multiplier?: number
          round_number?: number
          session_id?: string
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rounds_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rounds_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          bonus_chat_enabled: boolean
          bonus_enabled: boolean
          bonus_multiplier: number
          bonus_rounds: number
          class_id: string
          completed_at: string | null
          created_at: string
          created_by: string
          default_move_on_timeout: Database["public"]["Enums"]["move_choice"]
          group_size: number
          id: string
          mode: Database["public"]["Enums"]["session_mode"]
          num_rounds: number
          payoff_matrix: Json
          reveal_identities: boolean
          reveal_strategy_after: boolean
          round_seconds: number
          scenario_description: string | null
          scenario_label: string | null
          scoring_mode: Database["public"]["Enums"]["scoring_mode"]
          started_at: string | null
          status: Database["public"]["Enums"]["session_status"]
          title: string
        }
        Insert: {
          bonus_chat_enabled?: boolean
          bonus_enabled?: boolean
          bonus_multiplier?: number
          bonus_rounds?: number
          class_id: string
          completed_at?: string | null
          created_at?: string
          created_by: string
          default_move_on_timeout?: Database["public"]["Enums"]["move_choice"]
          group_size?: number
          id?: string
          mode: Database["public"]["Enums"]["session_mode"]
          num_rounds?: number
          payoff_matrix?: Json
          reveal_identities?: boolean
          reveal_strategy_after?: boolean
          round_seconds?: number
          scenario_description?: string | null
          scenario_label?: string | null
          scoring_mode?: Database["public"]["Enums"]["scoring_mode"]
          started_at?: string | null
          status?: Database["public"]["Enums"]["session_status"]
          title: string
        }
        Update: {
          bonus_chat_enabled?: boolean
          bonus_enabled?: boolean
          bonus_multiplier?: number
          bonus_rounds?: number
          class_id?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string
          default_move_on_timeout?: Database["public"]["Enums"]["move_choice"]
          group_size?: number
          id?: string
          mode?: Database["public"]["Enums"]["session_mode"]
          num_rounds?: number
          payoff_matrix?: Json
          reveal_identities?: boolean
          reveal_strategy_after?: boolean
          round_seconds?: number
          scenario_description?: string | null
          scenario_label?: string | null
          scoring_mode?: Database["public"]["Enums"]["scoring_mode"]
          started_at?: string | null
          status?: Database["public"]["Enums"]["session_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      is_enrolled_in: { Args: { target_class_id: string }; Returns: boolean }
      is_instructor_of: { Args: { target_class_id: string }; Returns: boolean }
    }
    Enums: {
      bot_strategy:
        | "cooperate"
        | "compete"
        | "tit_for_tat"
        | "grudge"
        | "grim_trigger"
        | "random"
        | "slow_to_anger"
        | "slow_to_trust"
      move_choice: "cooperate" | "compete"
      scoring_mode: "pooled" | "pairwise"
      session_mode: "practice" | "play"
      session_status: "draft" | "lobby" | "active" | "completed" | "cancelled"
      user_role: "admin" | "instructor" | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      bot_strategy: [
        "cooperate",
        "compete",
        "tit_for_tat",
        "grudge",
        "grim_trigger",
        "random",
        "slow_to_anger",
        "slow_to_trust",
      ],
      move_choice: ["cooperate", "compete"],
      scoring_mode: ["pooled", "pairwise"],
      session_mode: ["practice", "play"],
      session_status: ["draft", "lobby", "active", "completed", "cancelled"],
      user_role: ["admin", "instructor", "student"],
    },
  },
} as const

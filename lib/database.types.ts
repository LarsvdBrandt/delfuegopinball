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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      entries: {
        Row: {
          club_points: number | null
          created_at: string
          dropped_round: number | null
          final_position: number | null
          id: string
          name: string
          player_id: string
          status: string
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          club_points?: number | null
          created_at?: string
          dropped_round?: number | null
          final_position?: number | null
          id?: string
          name: string
          player_id: string
          status?: string
          tournament_id: string
        }
        Update: {
          club_points?: number | null
          created_at?: string
          dropped_round?: number | null
          final_position?: number | null
          id?: string
          name?: string
          player_id?: string
          status?: string
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entries_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entries_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      game_scores: {
        Row: {
          created_at: string
          id: string
          kast: string
          name: string
          score: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kast?: string
          name: string
          score: number
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kast?: string
          name?: string
          score?: number
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_scores_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      game_sessions: {
        Row: {
          id: string
          kast: string
          started_at: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          kast?: string
          started_at?: string
          used_at?: string | null
        }
        Update: {
          id?: string
          kast?: string
          started_at?: string
          used_at?: string | null
        }
        Relationships: []
      }
      machines: {
        Row: {
          active: boolean
          created_at: string
          id: string
          manufacturer: string | null
          name: string
          note: string | null
          opdb_id: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          manufacturer?: string | null
          name: string
          note?: string | null
          opdb_id?: string | null
          year?: number | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          manufacturer?: string | null
          name?: string
          note?: string | null
          opdb_id?: string | null
          year?: number | null
        }
        Relationships: []
      }
      match_players: {
        Row: {
          entry_id: string
          match_id: string
          place: number | null
          seat: number
        }
        ComputedFields: never
        Insert: {
          entry_id: string
          match_id: string
          place?: number | null
          seat: number
        }
        Update: {
          entry_id?: string
          match_id?: string
          place?: number | null
          seat?: number
        }
        Relationships: [
          {
            foreignKeyName: "match_players_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_players_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          done: boolean
          id: string
          machine_id: string | null
          position: number
          round: number
          tournament_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          done?: boolean
          id?: string
          machine_id?: string | null
          position: number
          round: number
          tournament_id: string
          updated_at?: string
        }
        Update: {
          done?: boolean
          id?: string
          machine_id?: string | null
          position?: number
          round?: number
          tournament_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      photos: {
        Row: {
          alt: string
          created_at: string
          height: number
          id: string
          path: string
          sort: number
          width: number
        }
        ComputedFields: never
        Insert: {
          alt?: string
          created_at?: string
          height: number
          id?: string
          path: string
          sort?: number
          width: number
        }
        Update: {
          alt?: string
          created_at?: string
          height?: number
          id?: string
          path?: string
          sort?: number
          width?: number
        }
        Relationships: []
      }
      players: {
        Row: {
          created_at: string
          id: string
          ifpa_id: number | null
          ifpa_points: number | null
          ifpa_rank: number | null
          ifpa_synced_at: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ifpa_id?: number | null
          ifpa_points?: number | null
          ifpa_rank?: number | null
          ifpa_synced_at?: string | null
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          ifpa_id?: number | null
          ifpa_points?: number | null
          ifpa_rank?: number | null
          ifpa_synced_at?: string | null
          name?: string
        }
        Relationships: []
      }
      rate_hits: {
        Row: {
          at: string
          key: string
        }
        ComputedFields: never
        Insert: {
          at?: string
          key: string
        }
        Update: {
          at?: string
          key?: string
        }
        Relationships: []
      }
      scores: {
        Row: {
          created_at: string
          entry_id: string
          id: string
          machine_id: string
          score: number
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_id: string
          id?: string
          machine_id: string
          score: number
          tournament_id: string
        }
        Update: {
          created_at?: string
          entry_id?: string
          id?: string
          machine_id?: string
          score?: number
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scores_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scores_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scores_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      secrets: {
        Row: {
          hint: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          hint: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          hint?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      staff: {
        Row: {
          created_at: string
          display_name: string
          role: string
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          role?: string
          user_id: string
          username: string
        }
        Update: {
          created_at?: string
          display_name?: string
          role?: string
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      tournaments: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          finished_at: string | null
          format: string
          group_size: number
          id: string
          ifpa_submitted: boolean
          ifpa_tournament_id: number | null
          machine_ids: string[]
          matchplay_id: number | null
          matchplay_snapshot: Json | null
          matchplay_synced_at: string | null
          max_players: number | null
          name: string
          rounds_planned: number
          score_key: string
          signup_open: boolean
          slug: string
          starts_at: string
          status: string
          strikes: number
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          finished_at?: string | null
          format: string
          group_size?: number
          id?: string
          ifpa_submitted?: boolean
          ifpa_tournament_id?: number | null
          machine_ids?: string[]
          matchplay_id?: number | null
          matchplay_snapshot?: Json | null
          matchplay_synced_at?: string | null
          max_players?: number | null
          name: string
          rounds_planned?: number
          score_key: string
          signup_open?: boolean
          slug: string
          starts_at: string
          status?: string
          strikes?: number
          visible?: boolean
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          finished_at?: string | null
          format?: string
          group_size?: number
          id?: string
          ifpa_submitted?: boolean
          ifpa_tournament_id?: number | null
          machine_ids?: string[]
          matchplay_id?: number | null
          matchplay_snapshot?: Json | null
          matchplay_synced_at?: string | null
          max_players?: number | null
          name?: string
          rounds_planned?: number
          score_key?: string
          signup_open?: boolean
          slug?: string
          starts_at?: string
          status?: string
          strikes?: number
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "tournaments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_round: {
        Args: { p_matches: Json; p_round: number; p_tournament: string }
        Returns: undefined
      }
      finish_tournament: {
        Args: { p_result: Json; p_tournament: string }
        Returns: undefined
      }
      hit: {
        Args: { p_key: string; p_max: number; p_seconds: number }
        Returns: boolean
      }
      save_match: {
        Args: { p_match: string; p_only_open: boolean; p_order: string[] }
        Returns: undefined
      }
      signup: {
        Args: {
          p_by_staff: boolean
          p_ifpa: number
          p_name: string
          p_tournament: string
        }
        Returns: {
          already: boolean
          entry_id: string
          entry_status: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

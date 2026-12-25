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
      catalog: {
        Row: {
          designer: string | null
          display: string | null
          group_id: string
          image: string | null
          ipdb_id: number | null
          kind: string | null
          links: NonNullable<Json>
          maker: string | null
          name: string
          opdb_id: string
          players: number | null
          search: string
          short_name: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          designer?: string | null
          display?: string | null
          group_id: string
          image?: string | null
          ipdb_id?: number | null
          kind?: string | null
          links?: NonNullable<Json>
          maker?: string | null
          name: string
          opdb_id: string
          players?: number | null
          search: string
          short_name?: string | null
          year?: number | null
        }
        Update: {
          designer?: string | null
          display?: string | null
          group_id?: string
          image?: string | null
          ipdb_id?: number | null
          kind?: string | null
          links?: NonNullable<Json>
          maker?: string | null
          name?: string
          opdb_id?: string
          players?: number | null
          search?: string
          short_name?: string | null
          year?: number | null
        }
        Relationships: []
      }
      clubs: {
        Row: {
          address: string
          area: string
          city: string
          contact_email: string
          contact_name: string
          country: string
          created_at: string
          email: string
          facebook: string
          hours: string
          id: string
          instagram: string
          name: string
          phone: string
          slug: string
          status: string
          website: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          area?: string
          city?: string
          contact_email?: string
          contact_name?: string
          country?: string
          created_at?: string
          email?: string
          facebook?: string
          hours?: string
          id?: string
          instagram?: string
          name: string
          phone?: string
          slug: string
          status?: string
          website?: string
        }
        Update: {
          address?: string
          area?: string
          city?: string
          contact_email?: string
          contact_name?: string
          country?: string
          created_at?: string
          email?: string
          facebook?: string
          hours?: string
          id?: string
          instagram?: string
          name?: string
          phone?: string
          slug?: string
          status?: string
          website?: string
        }
        Relationships: []
      }
      entries: {
        Row: {
          claim_ifpa: number | null
          claim_mp: number | null
          club_points: number | null
          created_at: string
          dropped_round: number | null
          final_position: number | null
          here: boolean
          id: string
          name: string
          paid: boolean
          player_id: string
          status: string
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          claim_ifpa?: number | null
          claim_mp?: number | null
          club_points?: number | null
          created_at?: string
          dropped_round?: number | null
          final_position?: number | null
          here?: boolean
          id?: string
          name: string
          paid?: boolean
          player_id: string
          status?: string
          tournament_id: string
        }
        Update: {
          claim_ifpa?: number | null
          claim_mp?: number | null
          club_points?: number | null
          created_at?: string
          dropped_round?: number | null
          final_position?: number | null
          here?: boolean
          id?: string
          name?: string
          paid?: boolean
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
      faults: {
        Row: {
          created_at: string
          id: string
          kind: string
          machine_id: string
          note: string
          solved_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          machine_id: string
          note?: string
          solved_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          machine_id?: string
          note?: string
          solved_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "faults_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
        ]
      }
      feeds: {
        Row: {
          count: number
          error: string | null
          key: string
          mark: string | null
          ok_at: string | null
          tried_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          count?: number
          error?: string | null
          key: string
          mark?: string | null
          ok_at?: string | null
          tried_at?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          count?: number
          error?: string | null
          key?: string
          mark?: string | null
          ok_at?: string | null
          tried_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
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
          club_id: string
          created_at: string
          id: string
          manufacturer: string | null
          name: string
          note: string | null
          opdb_id: string | null
          slug: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          club_id?: string
          created_at?: string
          id?: string
          manufacturer?: string | null
          name: string
          note?: string | null
          opdb_id?: string | null
          slug?: string
          year?: number | null
        }
        Update: {
          active?: boolean
          club_id?: string
          created_at?: string
          id?: string
          manufacturer?: string | null
          name?: string
          note?: string | null
          opdb_id?: string | null
          slug?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "machines_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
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
          finished_at: string | null
          id: string
          machine_id: string | null
          phase: string
          position: number
          round: number
          tournament_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          done?: boolean
          finished_at?: string | null
          id?: string
          machine_id?: string | null
          phase?: string
          position: number
          round: number
          tournament_id: string
          updated_at?: string
        }
        Update: {
          done?: boolean
          finished_at?: string | null
          id?: string
          machine_id?: string | null
          phase?: string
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
          country: string | null
          created_at: string
          hidden: boolean
          id: string
          ifpa_id: number | null
          ifpa_points: number | null
          ifpa_rank: number | null
          ifpa_synced_at: string | null
          mp_id: number | null
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          hidden?: boolean
          id?: string
          ifpa_id?: number | null
          ifpa_points?: number | null
          ifpa_rank?: number | null
          ifpa_synced_at?: string | null
          mp_id?: number | null
          name: string
          slug?: string
        }
        Update: {
          country?: string | null
          created_at?: string
          hidden?: boolean
          id?: string
          ifpa_id?: number | null
          ifpa_points?: number | null
          ifpa_rank?: number | null
          ifpa_synced_at?: string | null
          mp_id?: number | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      push_subs: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          entry_id: string
          p256dh: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          entry_id: string
          p256dh: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          entry_id?: string
          p256dh?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subs_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
        ]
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
      records: {
        Row: {
          created_at: string
          id: string
          machine_id: string
          name: string
          photo: string | null
          player_id: string | null
          score: number
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          machine_id: string
          name: string
          photo?: string | null
          player_id?: string | null
          score: number
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          machine_id?: string
          name?: string
          photo?: string | null
          player_id?: string | null
          score?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "records_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "records_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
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
          club_id: string
          created_at: string
          display_name: string
          role: string
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          club_id?: string
          created_at?: string
          display_name: string
          role?: string
          user_id: string
          username: string
        }
        Update: {
          club_id?: string
          created_at?: string
          display_name?: string
          role?: string
          user_id?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      tips: {
        Row: {
          id: number
          opdb_id: string
          text: string
          votes: number
        }
        ComputedFields: never
        Insert: {
          id: number
          opdb_id: string
          text: string
          votes?: number
        }
        Update: {
          id?: number
          opdb_id?: string
          text?: string
          votes?: number
        }
        Relationships: []
      }
      tournaments: {
        Row: {
          club_id: string
          created_at: string
          created_by: string | null
          description: string
          ends_at: string | null
          fee: string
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
          options: NonNullable<Json>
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
          club_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          fee?: string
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
          options?: NonNullable<Json>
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
          club_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          fee?: string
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
          options?: NonNullable<Json>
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
            foreignKeyName: "tournaments_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournaments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["user_id"]
          },
        ]
      }
      world_a: {
        Row: {
          ifpa_id: number | null
          key: string
          last_on: string | null
          low: number
          mp_id: number | null
          name: string
          rank: number
          rating: number
          search: string
          seen: string
        }
        ComputedFields: never
        Insert: {
          ifpa_id?: number | null
          key: string
          last_on?: string | null
          low: number
          mp_id?: number | null
          name: string
          rank: number
          rating: number
          search: string
          seen?: string
        }
        Update: {
          ifpa_id?: number | null
          key?: string
          last_on?: string | null
          low?: number
          mp_id?: number | null
          name?: string
          rank?: number
          rating?: number
          search?: string
          seen?: string
        }
        Relationships: []
      }
      world_b: {
        Row: {
          ifpa_id: number | null
          key: string
          last_on: string | null
          low: number
          mp_id: number | null
          name: string
          rank: number
          rating: number
          search: string
          seen: string
        }
        ComputedFields: never
        Insert: {
          ifpa_id?: number | null
          key: string
          last_on?: string | null
          low: number
          mp_id?: number | null
          name: string
          rank: number
          rating: number
          search: string
          seen?: string
        }
        Update: {
          ifpa_id?: number | null
          key?: string
          last_on?: string | null
          low?: number
          mp_id?: number | null
          name?: string
          rank?: number
          rating?: number
          search?: string
          seen?: string
        }
        Relationships: []
      }
    }
    Views: {
      best_scores: {
        Row: {
          at: string | null
          machine_id: string | null
          name: string | null
          player_id: string | null
          score: number | null
          source: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      world: {
        Row: {
          ifpa_id: number | null
          key: string | null
          last_on: string | null
          low: number | null
          mp_id: number | null
          name: string | null
          rank: number | null
          rating: number | null
          search: string | null
          seen: string | null
        }
        ComputedFields: never
        Insert: {
          ifpa_id?: number | null
          key?: string | null
          last_on?: string | null
          low?: number | null
          mp_id?: number | null
          name?: string | null
          rank?: number | null
          rating?: number | null
          search?: string | null
          seen?: string | null
        }
        Update: {
          ifpa_id?: number | null
          key?: string | null
          last_on?: string | null
          low?: number | null
          mp_id?: number | null
          name?: string | null
          rank?: number | null
          rating?: number | null
          search?: string | null
          seen?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_round: {
        Args: {
          p_matches: Json
          p_phase: string
          p_round: number
          p_tournament: string
        }
        Returns: undefined
      }
      approve_record: { Args: { p_record: string }; Returns: undefined }
      create_round: {
        Args: { p_matches: Json; p_round: number; p_tournament: string }
        Returns: undefined
      }
      enroll: {
        Args: {
          p_by_staff: boolean
          p_ifpa: number
          p_mp: number
          p_name: string
          p_tournament: string
        }
        Returns: {
          already: boolean
          entry_id: string
          entry_status: string
        }[]
      }
      fill_up: { Args: { p_tournament: string }; Returns: string[] }
      finish_tournament: {
        Args: { p_result: Json; p_tournament: string }
        Returns: undefined
      }
      forget_player: { Args: { p_player: string }; Returns: undefined }
      frenzy_add: {
        Args: {
          p_ends?: string
          p_last: number
          p_matches: Json
          p_tournament: string
        }
        Returns: undefined
      }
      hit: {
        Args: { p_key: string; p_max: number; p_seconds: number }
        Returns: boolean
      }
      home_club: { Args: Record<PropertyKey, never>; Returns: string }
      merge_players: {
        Args: { p_from: string; p_to: string }
        Returns: undefined
      }
      plain: { Args: { p: string }; Returns: string }
      player_for: {
        Args: {
          p_ifpa: number
          p_mp: number
          p_name: string
          p_trust?: boolean
        }
        Returns: string
      }
      popular_catalog: {
        Args: { p_limit?: number }
        Returns: {
          designer: string | null
          display: string | null
          group_id: string
          image: string | null
          ipdb_id: number | null
          kind: string | null
          links: NonNullable<Json>
          maker: string | null
          name: string
          opdb_id: string
          players: number | null
          search: string
          short_name: string | null
          year: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "catalog"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      rename_player: {
        Args: { p_name: string; p_player: string }
        Returns: undefined
      }
      save_match: {
        Args: { p_match: string; p_only_open: boolean; p_order: string[] }
        Returns: undefined
      }
      search_catalog: {
        Args: { p_limit?: number; p_q: string }
        Returns: {
          designer: string | null
          display: string | null
          group_id: string
          image: string | null
          ipdb_id: number | null
          kind: string | null
          links: NonNullable<Json>
          maker: string | null
          name: string
          opdb_id: string
          players: number | null
          search: string
          short_name: string | null
          year: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "catalog"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      search_world: {
        Args: { p_limit?: number; p_q: string }
        Returns: {
          ifpa_id: number | null
          key: string | null
          last_on: string | null
          low: number | null
          mp_id: number | null
          name: string | null
          rank: number | null
          rating: number | null
          search: string | null
          seen: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "world"
          isOneToOne: false
          isSetofReturn: true
        }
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
      slugify: { Args: { p: string }; Returns: string }
      stamp: { Args: { p_tournament: string }; Returns: string }
      stamp_for: { Args: { p_key: string }; Returns: string }
      undo_round: { Args: { p_tournament: string }; Returns: number }
      withdraw: { Args: { p_entry: string }; Returns: string }
      world_add: { Args: { p_rows: Json }; Returns: undefined }
      world_begin: { Args: Record<PropertyKey, never>; Returns: undefined }
      world_spare: { Args: Record<PropertyKey, never>; Returns: string }
      world_swap: { Args: Record<PropertyKey, never>; Returns: number }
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

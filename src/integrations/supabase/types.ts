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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          action: string
          admin_id: string
          affected_user_id: string | null
          created_at: string | null
          details: Json | null
          id: string
          reason: string | null
          resource_id: string | null
          resource_type: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          affected_user_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          reason?: string | null
          resource_id?: string | null
          resource_type: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          action?: string
          admin_id?: string
          affected_user_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          reason?: string | null
          resource_id?: string | null
          resource_type?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      app_updates: {
        Row: {
          accessibility_changes: string[] | null
          categories: string[] | null
          content: string | null
          cover_image_url: string | null
          created_at: string | null
          created_by: string | null
          fixes: string[] | null
          highlights: string[] | null
          id: string
          improvements: string[] | null
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["update_status"]
          summary: string
          title: string
          updated_at: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          accessibility_changes?: string[] | null
          categories?: string[] | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          fixes?: string[] | null
          highlights?: string[] | null
          id?: string
          improvements?: string[] | null
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["update_status"]
          summary: string
          title: string
          updated_at?: string | null
          version: string
        }
        Update: {
          accessibility_changes?: string[] | null
          categories?: string[] | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          fixes?: string[] | null
          highlights?: string[] | null
          id?: string
          improvements?: string[] | null
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["update_status"]
          summary?: string
          title?: string
          updated_at?: string | null
          version?: string
        }
        Relationships: []
      }
      bible_books: {
        Row: {
          canonical_order: number
          chapter_count: number
          created_at: string
          division: string
          name_pt: string
          testament: string
          usfm: string
        }
        ComputedFields: never
        Insert: {
          canonical_order: number
          chapter_count: number
          created_at?: string
          division: string
          name_pt: string
          testament: string
          usfm: string
        }
        Update: {
          canonical_order?: number
          chapter_count?: number
          created_at?: string
          division?: string
          name_pt?: string
          testament?: string
          usfm?: string
        }
        Relationships: []
      }
      bible_chapters: {
        Row: {
          book_usfm: string
          chapter_number: number
          verse_count: number
        }
        ComputedFields: never
        Insert: {
          book_usfm: string
          chapter_number: number
          verse_count: number
        }
        Update: {
          book_usfm?: string
          chapter_number?: number
          verse_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "bible_chapters_book_usfm_fkey"
            columns: ["book_usfm"]
            isOneToOne: false
            referencedRelation: "bible_books"
            referencedColumns: ["usfm"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          joined_at?: string
          user_id: string
        }
        Update: {
          group_id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_messages: {
        Row: {
          created_at: string
          group_id: string
          id: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          avatar: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          invite_code: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          invite_code?: string
          name: string
          updated_at?: string
        }
        Update: {
          avatar?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          invite_code?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      guided_plan_days: {
        Row: {
          completed_at: string
          day_key: string
          id: string
          plan_id: string
          reading_log_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          day_key: string
          id?: string
          plan_id: string
          reading_log_id?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string
          day_key?: string
          id?: string
          plan_id?: string
          reading_log_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guided_plan_days_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "guided_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guided_plan_days_reading_log_id_fkey"
            columns: ["reading_log_id"]
            isOneToOne: false
            referencedRelation: "reading_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      guided_plans: {
        Row: {
          completed_at: string | null
          created_at: string
          cycle: string
          id: string
          plan_key: string
          started_at: string
          status: string
          total_days: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          cycle?: string
          id?: string
          plan_key: string
          started_at?: string
          status?: string
          total_days: number
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          cycle?: string
          id?: string
          plan_key?: string
          started_at?: string
          status?: string
          total_days?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          current_streak: number
          email: string | null
          id: string
          last_read_date: string | null
          longest_streak: number
          name: string | null
          show_liturgical_home: boolean
          status: string | null
          suspension_reason: string | null
          timezone: string
          total_chapters_read: number
          updated_at: string
          youversion_link: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          current_streak?: number
          email?: string | null
          id: string
          last_read_date?: string | null
          longest_streak?: number
          name?: string | null
          show_liturgical_home?: boolean
          status?: string | null
          suspension_reason?: string | null
          timezone?: string
          total_chapters_read?: number
          updated_at?: string
          youversion_link?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          current_streak?: number
          email?: string | null
          id?: string
          last_read_date?: string | null
          longest_streak?: number
          name?: string | null
          show_liturgical_home?: boolean
          status?: string | null
          suspension_reason?: string | null
          timezone?: string
          total_chapters_read?: number
          updated_at?: string
          youversion_link?: string | null
        }
        Relationships: []
      }
      reactions: {
        Row: {
          created_at: string
          id: string
          log_id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          log_id: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          log_id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reactions_log_id_fkey"
            columns: ["log_id"]
            isOneToOne: false
            referencedRelation: "reading_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      reading_logs: {
        Row: {
          chapters_count: number
          chapters_text: string | null
          client_ref: string | null
          created_at: string
          duration_minutes: number | null
          id: string
          notes: string | null
          plan_id: string | null
          reading_date: string
          share_notes: boolean
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapters_count?: number
          chapters_text?: string | null
          client_ref?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          plan_id?: string | null
          reading_date?: string
          share_notes?: boolean
          updated_at?: string | null
          user_id: string
        }
        Update: {
          chapters_count?: number
          chapters_text?: string | null
          client_ref?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          plan_id?: string | null
          reading_date?: string
          share_notes?: boolean
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      reading_passages: {
        Row: {
          book_id: string
          created_at: string | null
          end_chapter: number | null
          end_verse: number | null
          id: string
          is_full_chapter: boolean | null
          reading_log_id: string
          start_chapter: number
          start_verse: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          book_id: string
          created_at?: string | null
          end_chapter?: number | null
          end_verse?: number | null
          id?: string
          is_full_chapter?: boolean | null
          reading_log_id: string
          start_chapter: number
          start_verse?: number | null
          user_id: string
        }
        Update: {
          book_id?: string
          created_at?: string | null
          end_chapter?: number | null
          end_verse?: number | null
          id?: string
          is_full_chapter?: boolean | null
          reading_log_id?: string
          start_chapter?: number
          start_verse?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reading_passages_reading_log_id_fkey"
            columns: ["reading_log_id"]
            isOneToOne: false
            referencedRelation: "reading_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      reading_plans: {
        Row: {
          books_today: string | null
          completed_days: number
          created_at: string
          description: string | null
          end_book: string | null
          goal_days: number
          id: string
          share_code: string | null
          start_book: string | null
          title: string
          total_days: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          books_today?: string | null
          completed_days?: number
          created_at?: string
          description?: string | null
          end_book?: string | null
          goal_days?: number
          id?: string
          share_code?: string | null
          start_book?: string | null
          title: string
          total_days?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          books_today?: string | null
          completed_days?: number
          created_at?: string
          description?: string | null
          end_book?: string | null
          goal_days?: number
          id?: string
          share_code?: string | null
          start_book?: string | null
          title?: string
          total_days?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      support_sessions: {
        Row: {
          admin_id: string
          closed_at: string | null
          created_at: string | null
          expires_at: string
          id: string
          reason: string
          status: string | null
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          closed_at?: string | null
          created_at?: string | null
          expires_at: string
          id?: string
          reason: string
          status?: string | null
          target_user_id: string
        }
        Update: {
          admin_id?: string
          closed_at?: string | null
          created_at?: string | null
          expires_at?: string
          id?: string
          reason?: string
          status?: string | null
          target_user_id?: string
        }
        Relationships: []
      }
      user_access_events: {
        Row: {
          created_at: string | null
          event_type: string
          id: string
          metadata: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      verse_marks: {
        Row: {
          book_id: string
          chapter: number
          color: string | null
          created_at: string
          id: string
          note: string | null
          saved: boolean
          updated_at: string
          user_id: string
          verse: number
        }
        ComputedFields: never
        Insert: {
          book_id: string
          chapter: number
          color?: string | null
          created_at?: string
          id?: string
          note?: string | null
          saved?: boolean
          updated_at?: string
          user_id: string
          verse: number
        }
        Update: {
          book_id?: string
          chapter?: number
          color?: string | null
          created_at?: string
          id?: string
          note?: string | null
          saved?: boolean
          updated_at?: string
          user_id?: string
          verse?: number
        }
        Relationships: [
          {
            foreignKeyName: "verse_marks_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "bible_books"
            referencedColumns: ["usfm"]
          },
        ]
      }
    }
    Views: {
      public_profiles: {
        Row: {
          avatar_url: string | null
          current_streak: number | null
          id: string | null
          longest_streak: number | null
          name: string | null
          total_chapters_read: number | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          current_streak?: number | null
          id?: string | null
          longest_streak?: number | null
          name?: string | null
          total_chapters_read?: number | null
        }
        Update: {
          avatar_url?: string | null
          current_streak?: number | null
          id?: string | null
          longest_streak?: number | null
          name?: string | null
          total_chapters_read?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_set_user_status: {
        Args: { _reason: string; _status: string; _user_id: string }
        Returns: undefined
      }
      calculate_user_streak: {
        Args: { _user_id: string }
        Returns: {
          current_streak: number
          longest_streak: number
        }[]
      }
      complete_guided_day: {
        Args: {
          p_chapters_count: number
          p_day_key: string
          p_passages: Json
          p_plan_id: string
          p_reading_date: string
        }
        Returns: string
      }
      get_daily_reading_summary: {
        Args: { _from: string; _to: string; _user_id: string }
        Returns: {
          chapters_count: number
          last_logged_at: string
          logs_count: number
          reading_date: string
        }[]
      }
      get_group_activity: {
        Args: { _group_id: string; _limit?: number }
        Returns: {
          chapters_count: number
          created_at: string
          id: string
          notes: string
          plan_title: string
          reading_date: string
          user_id: string
        }[]
      }
      get_group_members: {
        Args: { _group_id: string }
        Returns: {
          avatar_url: string
          current_streak: number
          id: string
          name: string
        }[]
      }
      get_group_weekly_ranking: {
        Args: { _group_id: string; _week_start: string }
        Returns: {
          chapters: number
          user_id: string
        }[]
      }
      get_reading_stats: {
        Args: { _user_id: string }
        Returns: {
          current_streak: number
          first_read_date: string
          last_read_date: string
          longest_gap: number
          longest_streak: number
          monthly_average: number
          today_local: string
          total_chapters: number
          total_read_days: number
          tz_name: string
          weekly_average: number
        }[]
      }
      has_any_admin_role: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      join_group_by_code: { Args: { _code: string }; Returns: string }
      log_reading_atomic: {
        Args: {
          p_chapters_count: number
          p_duration_minutes: number
          p_notes: string
          p_passages: Json
          p_plan_id: string
          p_reading_date: string
          p_user_id: string
        }
        Returns: string
      }
      log_reading_once: {
        Args: {
          p_chapters_count: number
          p_client_ref: string
          p_passages: Json
          p_reading_date: string
        }
        Returns: string
      }
      shares_group_with_log_owner: {
        Args: { _log_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "super_admin"
        | "support"
        | "analyst"
      update_status: "draft" | "scheduled" | "published" | "archived"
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
    Enums: {
      app_role: [
        "admin",
        "moderator",
        "user",
        "super_admin",
        "support",
        "analyst",
      ],
      update_status: ["draft", "scheduled", "published", "archived"],
    },
  },
} as const

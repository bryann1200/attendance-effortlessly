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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      attendance: {
        Row: {
          cohort: string
          created_at: string | null
          id: string
          is_present: boolean | null
          member_class: string
          member_name: string
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          cohort: string
          created_at?: string | null
          id?: string
          is_present?: boolean | null
          member_class: string
          member_name: string
          session_id?: string | null
        }
        Update: {
          cohort?: string
          created_at?: string | null
          id?: string
          is_present?: boolean | null
          member_class?: string
          member_name?: string
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chatapp_chat_participants: {
        Row: {
          chat_id: string
          joined_at: string | null
          last_read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          joined_at?: string | null
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          chat_id?: string
          joined_at?: string | null
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatapp_chat_participants_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chatapp_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      chatapp_chats: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          is_group: boolean
          name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_group?: boolean
          name?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_group?: boolean
          name?: string | null
        }
        Relationships: []
      }
      chatapp_friend_requests: {
        Row: {
          created_at: string | null
          from_user: string
          id: string
          responded_at: string | null
          status: string
          to_user: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          from_user: string
          id?: string
          responded_at?: string | null
          status?: string
          to_user: string
        }
        Update: {
          created_at?: string | null
          from_user?: string
          id?: string
          responded_at?: string | null
          status?: string
          to_user?: string
        }
        Relationships: []
      }
      chatapp_message_reactions: {
        Row: {
          created_at: string | null
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatapp_message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chatapp_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chatapp_messages: {
        Row: {
          chat_id: string | null
          content: string
          created_at: string | null
          id: string
          image_url: string | null
          sender_id: string | null
        }
        ComputedFields: never
        Insert: {
          chat_id?: string | null
          content: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          sender_id?: string | null
        }
        Update: {
          chat_id?: string | null
          content?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          sender_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chatapp_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chatapp_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      chatapp_nicknames: {
        Row: {
          chat_id: string
          created_at: string | null
          id: string
          nickname: string
          set_by: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          created_at?: string | null
          id?: string
          nickname: string
          set_by: string
          target_user_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string | null
          id?: string
          nickname?: string
          set_by?: string
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatapp_nicknames_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chatapp_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      chatapp_profiles: {
        Row: {
          avatar_color: string | null
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          created_at: string | null
          id: string
          notification_prefs: NonNullable<Json>
          status_emoji: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          avatar_color?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string | null
          id: string
          notification_prefs?: NonNullable<Json>
          status_emoji?: string | null
          username: string
        }
        Update: {
          avatar_color?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string | null
          id?: string
          notification_prefs?: NonNullable<Json>
          status_emoji?: string | null
          username?: string
        }
        Relationships: []
      }
      chatapp_settings: {
        Row: {
          background_url: string | null
          id: boolean
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          background_url?: string | null
          id?: boolean
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          background_url?: string | null
          id?: boolean
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      duty_attendance: {
        Row: {
          id: string
          marked_at: string | null
          member_id: string
          remark: string | null
          remarks: string | null
          slot_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          marked_at?: string | null
          member_id: string
          remark?: string | null
          remarks?: string | null
          slot_id?: string | null
          status?: string
        }
        Update: {
          id?: string
          marked_at?: string | null
          member_id?: string
          remark?: string | null
          remarks?: string | null
          slot_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "duty_attendance_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "duty_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      duty_cycles: {
        Row: {
          created_at: string | null
          day_of_week: string
          id: string
          label: string
          month: number
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          day_of_week: string
          id?: string
          label: string
          month: number
          year: number
        }
        Update: {
          created_at?: string | null
          day_of_week?: string
          id?: string
          label?: string
          month?: number
          year?: number
        }
        Relationships: []
      }
      duty_slots: {
        Row: {
          created_at: string | null
          cycle_id: string | null
          duty_date: string
          id: string
          member_ids: string[]
          notes: string | null
          overseer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          cycle_id?: string | null
          duty_date: string
          id?: string
          member_ids?: string[]
          notes?: string | null
          overseer_id?: string | null
        }
        Update: {
          created_at?: string | null
          cycle_id?: string | null
          duty_date?: string
          id?: string
          member_ids?: string[]
          notes?: string | null
          overseer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "duty_slots_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "duty_cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      emcee_history: {
        Row: {
          created_at: string
          id: number
          label: string
          roster: NonNullable<Json>
          term: number
          used_sec2: string[] | null
          used_sec3: string[] | null
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          label: string
          roster?: NonNullable<Json>
          term: number
          used_sec2?: string[] | null
          used_sec3?: string[] | null
          year: number
        }
        Update: {
          created_at?: string
          id?: number
          label?: string
          roster?: NonNullable<Json>
          term?: number
          used_sec2?: string[] | null
          used_sec3?: string[] | null
          year?: number
        }
        Relationships: []
      }
      flag_duty_history: {
        Row: {
          created_at: string
          id: number
          label: string
          month: number
          roster: NonNullable<Json>
          used_sec2: string[] | null
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          label: string
          month: number
          roster?: NonNullable<Json>
          used_sec2?: string[] | null
          year: number
        }
        Update: {
          created_at?: string
          id?: number
          label?: string
          month?: number
          roster?: NonNullable<Json>
          used_sec2?: string[] | null
          year?: number
        }
        Relationships: []
      }
      lc_duty_history: {
        Row: {
          created_at: string
          id: number
          label: string
          month: number
          roster: NonNullable<Json>
          used_exco: string[] | null
          used_sec2: string[] | null
          used_sec3: string[] | null
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          label: string
          month: number
          roster?: NonNullable<Json>
          used_exco?: string[] | null
          used_sec2?: string[] | null
          used_sec3?: string[] | null
          year: number
        }
        Update: {
          created_at?: string
          id?: number
          label?: string
          month?: number
          roster?: NonNullable<Json>
          used_exco?: string[] | null
          used_sec2?: string[] | null
          used_sec3?: string[] | null
          year?: number
        }
        Relationships: []
      }
      members: {
        Row: {
          class: string
          dept: string
          exco: boolean | null
          gender: string | null
          id: string
          name: string
          sec: number
        }
        ComputedFields: never
        Insert: {
          class: string
          dept: string
          exco?: boolean | null
          gender?: string | null
          id: string
          name: string
          sec: number
        }
        Update: {
          class?: string
          dept?: string
          exco?: boolean | null
          gender?: string | null
          id?: string
          name?: string
          sec?: number
        }
        Relationships: []
      }
      session_attendance: {
        Row: {
          id: string
          marked_at: string | null
          member_id: string | null
          remarks: string | null
          session_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          marked_at?: string | null
          member_id?: string | null
          remarks?: string | null
          session_id?: string | null
          status?: string
        }
        Update: {
          id?: string
          marked_at?: string | null
          member_id?: string | null
          remarks?: string | null
          session_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_attendance_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          created_at: string | null
          date: string
          event_type: string
          id: string
          notes: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date: string
          event_type: string
          id?: string
          notes?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          date?: string
          event_type?: string
          id?: string
          notes?: string | null
          title?: string
        }
        Relationships: []
      }
      teleprompter_scripts: {
        Row: {
          created_at: string
          cues: NonNullable<Json>
          id: string
          speakers: NonNullable<Json>
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cues?: NonNullable<Json>
          id?: string
          speakers?: NonNullable<Json>
          title?: string
        }
        Update: {
          created_at?: string
          cues?: NonNullable<Json>
          id?: string
          speakers?: NonNullable<Json>
          title?: string
        }
        Relationships: []
      }
      teleprompter_sessions: {
        Row: {
          current_index: number
          id: string
          is_active: boolean
          script_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          current_index?: number
          id?: string
          is_active?: boolean
          script_id: string
          updated_at?: string
        }
        Update: {
          current_index?: number
          id?: string
          is_active?: boolean
          script_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teleprompter_sessions_script_id_fkey"
            columns: ["script_id"]
            isOneToOne: false
            referencedRelation: "teleprompter_scripts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      chatapp_friends: {
        Row: {
          friend_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      chatapp_cleanup_old_photos: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      chatapp_is_participant: {
        Args: { p_chat_id: string; p_user_id: string }
        Returns: boolean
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

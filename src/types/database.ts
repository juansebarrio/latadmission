// Shape mínimo del schema para tipar el kanban en la sesión de mock.
// Cuando se conecte Supabase real, reemplazar este archivo por la salida de:
//   supabase gen types typescript --local > src/types/database.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type LeadTrack = 'essential' | 'standard' | 'comprehensive'
export type LeadSource = 'linkedin' | 'web' | 'referral' | 'manual'
export type AppUserRole = 'admin' | 'editor' | 'viewer'

export interface Database {
  public: {
    Tables: {
      app_users: {
        Row: {
          id: string
          auth_user_id: string
          email: string
          full_name: string
          role: AppUserRole
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: Omit<
          Database['public']['Tables']['app_users']['Row'],
          'id' | 'created_at' | 'updated_at'
        > & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['app_users']['Insert']>
      }
      lead_stages: {
        Row: {
          id: string
          user_id: string
          name: string
          position: number
          color: string | null
          is_terminal: boolean
          is_cold_eligible: boolean
          cold_threshold_days: number | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<
          Database['public']['Tables']['lead_stages']['Row'],
          'id' | 'created_at' | 'updated_at'
        > & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['lead_stages']['Insert']>
      }
      leads: {
        Row: {
          id: string
          user_id: string
          stage_id: string
          full_name: string
          email: string | null
          phone_e164: string | null
          country_iso: string | null
          preferred_language: string | null
          source: LeadSource | null
          source_metadata: Json
          target_schools: string[] | null
          target_track: LeadTrack | null
          notes: string | null
          internal_priority: number
          last_contact_at: string | null
          stage_changed_at: string
          archived_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<
          Database['public']['Tables']['leads']['Row'],
          'id' | 'created_at' | 'updated_at' | 'stage_changed_at'
        > & {
          id?: string
          created_at?: string
          updated_at?: string
          stage_changed_at?: string
        }
        Update: Partial<Database['public']['Tables']['leads']['Insert']>
      }
    }
    Views: {
      lead_with_summary: {
        Row: Database['public']['Tables']['leads']['Row'] & {
          stage_name: string
          stage_color: string | null
          stage_is_terminal: boolean
          last_message_at: string | null
          message_count: number
          days_in_stage: number
          is_cold: boolean
        }
      }
    }
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

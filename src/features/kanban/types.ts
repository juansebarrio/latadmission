import type { Database } from '@/types/database'

export type LeadStage = Database['public']['Tables']['lead_stages']['Row']
export type Lead = Database['public']['Tables']['leads']['Row']
export type LeadInsert = Database['public']['Tables']['leads']['Insert']
export type LeadSummary = Database['public']['Views']['lead_with_summary']['Row']

export type KanbanData = {
  stages: LeadStage[]
  leads: LeadSummary[]
}

export type LeadsByStage = Map<string, LeadSummary[]>

export type TrackColor = { text: string; bg: string }

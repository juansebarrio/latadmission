import 'server-only'
import { getStages, getLeadSummaries } from '../lib/mock-store'
import type { KanbanData } from '../types'

export async function fetchKanbanData(): Promise<KanbanData> {
  // Mock: lee del store en memoria. Cuando se conecte Supabase real,
  // reemplazar por:
  //   const supabase = await createClient()
  //   const stages = await supabase.from('lead_stages').select('*').order('position')
  //   const leads  = await supabase.from('lead_with_summary').select('*')
  //                                .is('archived_at', null)
  //                                .order('internal_priority', { ascending: false })
  //                                .order('created_at', { ascending: false })
  return {
    stages: getStages(),
    leads: getLeadSummaries(),
  }
}

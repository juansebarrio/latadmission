import { randomUUID } from 'node:crypto'
import type { Lead, LeadStage, LeadSummary } from '../types'

// In-memory mock para la sesión kanban-mockeado.
// El estado vive en el módulo y persiste mientras el dev server no se reinicie.
// Cuando se conecte Supabase real, reemplazar las funciones de lectura/escritura
// por queries y mutations contra la DB. La forma de los datos coincide con
// lead_with_summary, así el cambio es local a este módulo + server/queries.ts.

const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001'

const STAGE_DEFS: Array<Omit<LeadStage, 'id' | 'created_at' | 'updated_at'>> = [
  { user_id: MOCK_USER_ID, name: 'Contactado',        position: 1, color: '#6B8CFF', is_terminal: false, is_cold_eligible: true,  cold_threshold_days: 7 },
  { user_id: MOCK_USER_ID, name: 'Conectado',         position: 2, color: '#7A9DFF', is_terminal: false, is_cold_eligible: true,  cold_threshold_days: 5 },
  { user_id: MOCK_USER_ID, name: 'Conversando',       position: 3, color: '#8B6FFF', is_terminal: false, is_cold_eligible: true,  cold_threshold_days: 7 },
  { user_id: MOCK_USER_ID, name: 'Call agendada',     position: 4, color: '#A67AFF', is_terminal: false, is_cold_eligible: true,  cold_threshold_days: 3 },
  { user_id: MOCK_USER_ID, name: 'Call hecha',        position: 5, color: '#5DC7E0', is_terminal: false, is_cold_eligible: true,  cold_threshold_days: 5 },
  { user_id: MOCK_USER_ID, name: 'Propuesta enviada', position: 6, color: '#5DC7E0', is_terminal: false, is_cold_eligible: true,  cold_threshold_days: 7 },
  { user_id: MOCK_USER_ID, name: 'Cliente firmado',   position: 7, color: '#3aa03a', is_terminal: true,  is_cold_eligible: false, cold_threshold_days: null },
  { user_id: MOCK_USER_ID, name: 'Frío',              position: 8, color: '#888888', is_terminal: true,  is_cold_eligible: false, cold_threshold_days: null },
]

type LeadSeed = {
  full_name: string
  phone_e164: string
  country_iso: string
  source: Lead['source']
  target_track: Lead['target_track']
  target_schools: string[]
  days_since_contact: number
  stage_position: number
}

const LEAD_SEEDS: LeadSeed[] = [
  { full_name: 'Pedro Almeida',     phone_e164: '+5491123456789', country_iso: 'AR', source: 'linkedin', target_track: 'comprehensive', target_schools: ['Wharton', 'Booth'],     days_since_contact: 3, stage_position: 1 },
  { full_name: 'Sofía Martínez',    phone_e164: '+573001234567',  country_iso: 'CO', source: 'referral', target_track: 'standard',      target_schools: ['Kellogg', 'Tuck'],      days_since_contact: 1, stage_position: 1 },
  { full_name: 'Carlos Gutiérrez',  phone_e164: '+521234509876',  country_iso: 'MX', source: 'linkedin', target_track: 'comprehensive', target_schools: ['Stanford', 'MIT'],      days_since_contact: 2, stage_position: 2 },
  { full_name: 'Diego Salazar',     phone_e164: '+51987654321',   country_iso: 'PE', source: 'linkedin', target_track: 'comprehensive', target_schools: ['Wharton'],              days_since_contact: 8, stage_position: 3 },
  { full_name: 'Lucía Fernández',   phone_e164: '+5491198765432', country_iso: 'AR', source: 'web',      target_track: 'standard',      target_schools: ['Booth'],                days_since_contact: 4, stage_position: 3 },
  { full_name: 'Andrés Vega',       phone_e164: '+521567890123',  country_iso: 'MX', source: 'linkedin', target_track: 'standard',      target_schools: ['MIT', 'Tuck'],          days_since_contact: 2, stage_position: 3 },
  { full_name: 'Felipe Rojas',      phone_e164: '+573109876543',  country_iso: 'CO', source: 'linkedin', target_track: 'essential',     target_schools: ['Kellogg'],              days_since_contact: 5, stage_position: 4 },
  { full_name: 'Valeria López',     phone_e164: '+521234567890',  country_iso: 'MX', source: 'linkedin', target_track: 'standard',      target_schools: ['Wharton'],              days_since_contact: 2, stage_position: 4 },
  { full_name: 'Jorge Reyes',       phone_e164: '+51912345678',   country_iso: 'PE', source: 'referral', target_track: 'comprehensive', target_schools: ['Stanford'],             days_since_contact: 7, stage_position: 5 },
  { full_name: 'Tomás Herrera',     phone_e164: '+521098765432',  country_iso: 'MX', source: 'linkedin', target_track: 'standard',      target_schools: ['MIT'],                  days_since_contact: 3, stage_position: 5 },
  { full_name: 'María Ortiz',       phone_e164: '+5491145678901', country_iso: 'AR', source: 'linkedin', target_track: 'comprehensive', target_schools: ['Booth', 'Kellogg'],     days_since_contact: 9, stage_position: 6 },
  { full_name: 'Rocío Mendoza',     phone_e164: '+573201234567',  country_iso: 'CO', source: 'web',      target_track: 'comprehensive', target_schools: ['Kellogg'],              days_since_contact: 1, stage_position: 7 },
]

type Store = {
  initialized: boolean
  stages: LeadStage[]
  leads: Map<string, Lead>
}

const store: Store = {
  initialized: false,
  stages: [],
  leads: new Map(),
}

function isoDaysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

function initialize() {
  if (store.initialized) return
  const now = new Date().toISOString()

  store.stages = STAGE_DEFS.map((def) => ({
    ...def,
    id: randomUUID(),
    created_at: now,
    updated_at: now,
  }))

  const stagesByPosition = new Map<number, LeadStage>()
  for (const stage of store.stages) {
    stagesByPosition.set(stage.position, stage)
  }

  for (const seed of LEAD_SEEDS) {
    const stage = stagesByPosition.get(seed.stage_position)
    if (!stage) continue
    const id = randomUUID()
    const contactAt = isoDaysAgo(seed.days_since_contact)
    store.leads.set(id, {
      id,
      user_id: MOCK_USER_ID,
      stage_id: stage.id,
      full_name: seed.full_name,
      email: null,
      phone_e164: seed.phone_e164,
      country_iso: seed.country_iso,
      preferred_language: 'es',
      source: seed.source,
      source_metadata: {},
      target_schools: seed.target_schools,
      target_track: seed.target_track,
      notes: null,
      internal_priority: 0,
      last_contact_at: contactAt,
      stage_changed_at: contactAt,
      archived_at: null,
      created_at: contactAt,
      updated_at: contactAt,
    })
  }

  store.initialized = true
}

function daysBetween(fromIso: string | null, to: Date): number {
  if (!fromIso) return 0
  const from = new Date(fromIso)
  const ms = to.getTime() - from.getTime()
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)))
}

function toSummary(lead: Lead, stage: LeadStage): LeadSummary {
  const now = new Date()
  const daysSinceContact = daysBetween(lead.last_contact_at, now)
  const isCold =
    stage.is_cold_eligible &&
    stage.cold_threshold_days !== null &&
    daysSinceContact >= stage.cold_threshold_days
  return {
    ...lead,
    stage_name: stage.name,
    stage_color: stage.color,
    stage_is_terminal: stage.is_terminal,
    last_message_at: null,
    message_count: 0,
    days_in_stage: daysBetween(lead.stage_changed_at, now),
    is_cold: isCold,
  }
}

export function getStages(): LeadStage[] {
  initialize()
  return [...store.stages].sort((a, b) => a.position - b.position)
}

export function getLeadSummaries(): LeadSummary[] {
  initialize()
  const stagesById = new Map(store.stages.map((s) => [s.id, s]))
  const summaries: LeadSummary[] = []
  for (const lead of store.leads.values()) {
    if (lead.archived_at) continue
    const stage = stagesById.get(lead.stage_id)
    if (!stage) continue
    summaries.push(toSummary(lead, stage))
  }
  return summaries.sort((a, b) => {
    if (a.internal_priority !== b.internal_priority) {
      return b.internal_priority - a.internal_priority
    }
    return b.created_at.localeCompare(a.created_at)
  })
}

export function moveLeadStage(leadId: string, stageId: string): void {
  initialize()
  const lead = store.leads.get(leadId)
  if (!lead) throw new Error(`Lead no encontrado: ${leadId}`)
  const stageExists = store.stages.some((s) => s.id === stageId)
  if (!stageExists) throw new Error(`Stage no encontrado: ${stageId}`)
  if (lead.stage_id === stageId) return
  const now = new Date().toISOString()
  store.leads.set(leadId, {
    ...lead,
    stage_id: stageId,
    stage_changed_at: now,
    updated_at: now,
  })
}

export type CreateLeadInput = {
  full_name: string
  phone_e164: string
  email?: string | null
  country_iso: string
  source: Lead['source']
  target_track?: Lead['target_track']
  target_schools?: string[]
  stage_id: string
  notes?: string | null
}

export function createMockLead(input: CreateLeadInput): Lead {
  initialize()
  const stageExists = store.stages.some((s) => s.id === input.stage_id)
  if (!stageExists) throw new Error(`Stage no encontrado: ${input.stage_id}`)
  const now = new Date().toISOString()
  const id = randomUUID()
  const lead: Lead = {
    id,
    user_id: MOCK_USER_ID,
    stage_id: input.stage_id,
    full_name: input.full_name,
    email: input.email ?? null,
    phone_e164: input.phone_e164,
    country_iso: input.country_iso,
    preferred_language: 'es',
    source: input.source,
    source_metadata: {},
    target_schools: input.target_schools ?? [],
    target_track: input.target_track ?? null,
    notes: input.notes ?? null,
    internal_priority: 0,
    last_contact_at: now,
    stage_changed_at: now,
    archived_at: null,
    created_at: now,
    updated_at: now,
  }
  store.leads.set(id, lead)
  return lead
}

export function archiveMockLead(leadId: string): void {
  initialize()
  const lead = store.leads.get(leadId)
  if (!lead) throw new Error(`Lead no encontrado: ${leadId}`)
  const now = new Date().toISOString()
  store.leads.set(leadId, {
    ...lead,
    archived_at: now,
    updated_at: now,
  })
}

export function getLeadById(leadId: string): Lead | null {
  initialize()
  return store.leads.get(leadId) ?? null
}

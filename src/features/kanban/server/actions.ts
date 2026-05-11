'use server'

import { revalidatePath } from 'next/cache'
import {
  archiveMockLead,
  createMockLead,
  moveLeadStage,
  type CreateLeadInput,
} from '../lib/mock-store'
import { NewLeadSchema, type NewLeadInput } from '../lib/schemas'

type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string }

export async function moveLeadToStage(
  leadId: string,
  stageId: string
): Promise<ActionResult> {
  try {
    moveLeadStage(leadId, stageId)
    revalidatePath('/dashboard')
    return { ok: true, data: undefined }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error desconocido',
    }
  }
}

export async function createLead(
  input: NewLeadInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = NewLeadSchema.safeParse(input)
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    return {
      ok: false,
      error: firstIssue?.message ?? 'Datos inválidos',
    }
  }
  try {
    const payload: CreateLeadInput = {
      full_name: parsed.data.full_name,
      phone_e164: parsed.data.phone_e164,
      email: parsed.data.email || null,
      country_iso: parsed.data.country_iso,
      source: parsed.data.source,
      target_track: parsed.data.target_track,
      target_schools: parsed.data.target_schools,
      stage_id: parsed.data.stage_id,
      notes: parsed.data.notes || null,
    }
    const lead = createMockLead(payload)
    revalidatePath('/dashboard')
    return { ok: true, data: { id: lead.id } }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error desconocido',
    }
  }
}

export async function archiveLead(leadId: string): Promise<ActionResult> {
  try {
    archiveMockLead(leadId)
    revalidatePath('/dashboard')
    return { ok: true, data: undefined }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error desconocido',
    }
  }
}

import { differenceInCalendarDays, parseISO } from 'date-fns'
import type { LeadStage, LeadSummary, LeadsByStage, TrackColor } from '../types'

const countryFlags: Record<string, string> = {
  MX: '🇲🇽',
  PE: '🇵🇪',
  CO: '🇨🇴',
  AR: '🇦🇷',
  CL: '🇨🇱',
  BR: '🇧🇷',
  EC: '🇪🇨',
  UY: '🇺🇾',
  VE: '🇻🇪',
  BO: '🇧🇴',
  PY: '🇵🇾',
  CR: '🇨🇷',
}

const trackPalette: Record<string, TrackColor> = {
  essential: { text: '#6B8CFF', bg: 'rgba(107,140,255,0.08)' },
  standard: { text: '#8B6FFF', bg: 'rgba(139,111,255,0.08)' },
  comprehensive: { text: '#5DC7E0', bg: 'rgba(93,199,224,0.08)' },
}

export function getCountryFlag(countryIso: string | null | undefined): string {
  if (!countryIso) return '🏳️'
  return countryFlags[countryIso.toUpperCase()] ?? '🏳️'
}

export function getTrackColor(track: string | null | undefined): TrackColor {
  if (!track) return { text: '#71717a', bg: 'rgba(113,113,122,0.08)' }
  return trackPalette[track] ?? { text: '#71717a', bg: 'rgba(113,113,122,0.08)' }
}

export function formatDaysAgo(date: string | null | undefined): string {
  if (!date) return '—'
  const days = differenceInCalendarDays(new Date(), parseISO(date))
  if (days <= 0) return 'hoy'
  if (days === 1) return 'ayer'
  return `${days}d`
}

export function groupLeadsByStage(
  leads: LeadSummary[],
  stages: LeadStage[]
): LeadsByStage {
  const map: LeadsByStage = new Map()
  for (const stage of stages) {
    map.set(stage.id, [])
  }
  for (const lead of leads) {
    const bucket = map.get(lead.stage_id)
    if (bucket) bucket.push(lead)
  }
  return map
}

export function countColdLeads(leads: LeadSummary[]): number {
  let count = 0
  for (const lead of leads) {
    if (lead.is_cold) count += 1
  }
  return count
}

export function formatTrackLabel(track: string | null | undefined): string {
  if (!track) return ''
  return track.charAt(0).toUpperCase() + track.slice(1)
}

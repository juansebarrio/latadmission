'use client'

import { useCallback, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { LeadSummary } from '../types'

export type FilterKey = 'q' | 'country' | 'track' | 'cold'

export function useKanbanFilters(leads: LeadSummary[]) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const q = searchParams.get('q') ?? ''
  const country = searchParams.get('country') ?? 'all'
  const track = searchParams.get('track') ?? 'all'
  const coldOnly = searchParams.get('cold') === 'true'

  const setFilter = useCallback(
    (key: FilterKey, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value === null || value === '' || value === 'all') {
        params.delete(key)
      } else {
        params.set(key, value)
      }
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [searchParams, router, pathname]
  )

  const filteredLeads = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return leads.filter((lead) => {
      if (needle) {
        const haystack = `${lead.full_name} ${(lead.target_schools ?? []).join(' ')}`.toLowerCase()
        if (!haystack.includes(needle)) return false
      }
      if (country !== 'all' && lead.country_iso !== country) return false
      if (track !== 'all' && lead.target_track !== track) return false
      if (coldOnly && !lead.is_cold) return false
      return true
    })
  }, [leads, q, country, track, coldOnly])

  return { filteredLeads, q, country, track, coldOnly, setFilter }
}

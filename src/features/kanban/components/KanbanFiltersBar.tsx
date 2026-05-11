'use client'

import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { FilterKey } from '../hooks/useKanbanFilters'

type Props = {
  q: string
  country: string
  track: string
  coldOnly: boolean
  countriesAvailable: string[]
  setFilter: (key: FilterKey, value: string | null) => void
}

const TRACKS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'Todos los tracks' },
  { value: 'essential', label: 'Essential' },
  { value: 'standard', label: 'Standard' },
  { value: 'comprehensive', label: 'Comprehensive' },
]

export function KanbanFiltersBar({
  q,
  country,
  track,
  coldOnly,
  countriesAvailable,
  setFilter,
}: Props) {
  const [localQ, setLocalQ] = useState(q)

  useEffect(() => {
    setLocalQ(q)
  }, [q])

  useEffect(() => {
    const id = setTimeout(() => {
      if (localQ !== q) setFilter('q', localQ || null)
    }, 300)
    return () => clearTimeout(id)
  }, [localQ, q, setFilter])

  return (
    <div className="flex flex-wrap items-center gap-3 px-10 py-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          type="search"
          placeholder="Buscar por nombre o escuela…"
          value={localQ}
          onChange={(e) => setLocalQ(e.target.value)}
          className="h-9 w-72 pl-9"
        />
      </div>

      <Select value={track} onValueChange={(v) => setFilter('track', v)}>
        <SelectTrigger className="h-9 w-44">
          <SelectValue placeholder="Todos los tracks" />
        </SelectTrigger>
        <SelectContent>
          {TRACKS.map((t) => (
            <SelectItem key={t.value} value={t.value}>
              {t.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={country} onValueChange={(v) => setFilter('country', v)}>
        <SelectTrigger className="h-9 w-44">
          <SelectValue placeholder="Todos los países" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los países</SelectItem>
          {countriesAvailable.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <button
        type="button"
        onClick={() => setFilter('cold', coldOnly ? null : 'true')}
        className={`flex h-9 items-center gap-2 rounded-full border px-3 text-sm transition ${
          coldOnly
            ? 'border-red-300 bg-red-50 text-red-700'
            : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        Solo atrasados
      </button>
    </div>
  )
}

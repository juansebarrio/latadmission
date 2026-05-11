'use client'

import { useMemo, useState, useTransition } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { KanbanColumn } from './KanbanColumn'
import { KanbanCard } from './KanbanCard'
import { KanbanFiltersBar } from './KanbanFiltersBar'
import { NewLeadDialog } from './NewLeadDialog'
import { LeadDetailSheet } from './LeadDetailSheet'
import { useKanbanFilters } from '../hooks/useKanbanFilters'
import { useKanbanDnd } from '../hooks/useKanbanDnd'
import { groupLeadsByStage } from '../lib/kanban-utils'
import { archiveLead } from '../server/actions'
import type { LeadStage, LeadSummary } from '../types'

type Props = {
  stages: LeadStage[]
  leads: LeadSummary[]
}

export function KanbanBoard({ stages, leads }: Props) {
  const { optimisticLeads, handleDragEnd } = useKanbanDnd(leads)
  const { filteredLeads, q, country, track, coldOnly, setFilter } =
    useKanbanFilters(optimisticLeads)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [defaultStageId, setDefaultStageId] = useState<string | null>(null)
  const [selected, setSelected] = useState<LeadSummary | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const totalCount = optimisticLeads.length
  const filteredCount = filteredLeads.length
  const grouped = useMemo(
    () => groupLeadsByStage(filteredLeads, stages),
    [filteredLeads, stages]
  )
  const countriesAvailable = useMemo(() => {
    const set = new Set<string>()
    for (const lead of optimisticLeads) {
      if (lead.country_iso) set.add(lead.country_iso)
    }
    return Array.from(set).sort()
  }, [optimisticLeads])
  const activeLead = activeId
    ? optimisticLeads.find((l) => l.id === activeId) ?? null
    : null

  function onDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id))
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveId(null)
    const { active, over } = event
    if (!over) return
    const overData = over.data.current as { type?: string; stageId?: string } | undefined
    if (!overData || overData.type !== 'stage' || !overData.stageId) return
    handleDragEnd(String(active.id), overData.stageId)
  }

  function openDialogForStage(stageId: string | null) {
    setDefaultStageId(stageId)
    setDialogOpen(true)
  }

  function handleArchive(leadId: string) {
    startTransition(async () => {
      const result = await archiveLead(leadId)
      if (result.ok) toast.success('Lead archivado')
      else toast.error('No se pudo archivar', { description: result.error })
    })
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-start justify-between border-b border-zinc-200 bg-white px-10 pt-8 pb-6">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-widest text-zinc-400">
            Pipeline de leads
          </div>
          <h1 className="mt-1 text-3xl font-semibold text-zinc-900">
            {filteredCount === totalCount ? totalCount : `${filteredCount} / ${totalCount}`}{' '}
            leads{' '}
            <span className="italic font-normal text-violet-600">en proceso</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              type="search"
              placeholder="Buscar lead o escuela…"
              value={q}
              onChange={(e) => setFilter('q', e.target.value || null)}
              className="h-10 w-72 pl-9"
            />
          </div>
          <Button
            onClick={() => openDialogForStage(null)}
            className="h-10 bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800"
          >
            + Nuevo lead
          </Button>
        </div>
      </header>

      <nav className="flex items-center gap-6 border-b border-zinc-200 bg-white px-10">
        <button className="border-b-2 border-zinc-900 px-1 py-3 text-sm font-medium text-zinc-900">
          Pipeline Kanban
        </button>
        <button
          className="px-1 py-3 text-sm text-zinc-500 hover:text-zinc-700"
          disabled
        >
          Evaluación de perfiles
        </button>
        <button
          className="px-1 py-3 text-sm text-zinc-500 hover:text-zinc-700"
          disabled
        >
          Próximas calls
        </button>
      </nav>

      <KanbanFiltersBar
        q={q}
        country={country}
        track={track}
        coldOnly={coldOnly}
        countriesAvailable={countriesAvailable}
        setFilter={setFilter}
      />

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="flex flex-1 gap-4 overflow-x-auto px-10 pb-10">
          {stages.map((stage) => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              leads={grouped.get(stage.id) ?? []}
              onCardClick={setSelected}
              onArchive={handleArchive}
              onNewLead={openDialogForStage}
            />
          ))}
        </div>
        <DragOverlay>
          {activeLead && (
            <div className="opacity-90">
              <KanbanCard lead={activeLead} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <NewLeadDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        stages={stages}
        defaultStageId={defaultStageId}
      />

      <LeadDetailSheet
        lead={selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      />
    </div>
  )
}

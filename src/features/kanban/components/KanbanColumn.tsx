'use client'

import { useDroppable } from '@dnd-kit/core'
import { KanbanCard } from './KanbanCard'
import { KanbanColumnHeader } from './KanbanColumnHeader'
import { KanbanEmptyColumn } from './KanbanEmptyColumn'
import type { LeadStage, LeadSummary } from '../types'

type Props = {
  stage: LeadStage
  leads: LeadSummary[]
  onCardClick?: (lead: LeadSummary) => void
  onArchive?: (leadId: string) => void
  onNewLead?: (stageId: string) => void
}

export function KanbanColumn({
  stage,
  leads,
  onCardClick,
  onArchive,
  onNewLead,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
    data: { type: 'stage', stageId: stage.id },
  })

  const coldCount = leads.filter((l) => l.is_cold).length

  return (
    <div
      ref={setNodeRef}
      className={`flex w-[270px] shrink-0 flex-col rounded-lg border ${
        isOver ? 'border-violet-300 bg-violet-50/60' : 'border-zinc-200 bg-zinc-50/60'
      } ${stage.is_terminal ? 'opacity-90' : ''}`}
    >
      <KanbanColumnHeader
        stage={stage}
        count={leads.length}
        coldCount={coldCount}
        onNewLead={onNewLead}
      />
      {leads.length === 0 ? (
        <KanbanEmptyColumn />
      ) : (
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 pb-3">
          {leads.map((lead) => (
            <KanbanCard
              key={lead.id}
              lead={lead}
              onClick={onCardClick}
              onArchive={onArchive}
            />
          ))}
        </div>
      )}
    </div>
  )
}

'use client'

import { Plus } from 'lucide-react'
import type { LeadStage } from '../types'

type Props = {
  stage: LeadStage
  count: number
  coldCount: number
  onNewLead?: (stageId: string) => void
}

export function KanbanColumnHeader({ stage, count, coldCount, onNewLead }: Props) {
  const positionLabel = stage.position.toString().padStart(2, '0')
  return (
    <div className="px-3 pb-2 pt-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-zinc-900">
            <span className="text-zinc-400">{positionLabel} · </span>
            {stage.name}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
            <span>
              {count} {count === 1 ? 'lead' : 'leads'}
            </span>
            {coldCount > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                {coldCount} atrasado{coldCount === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>
        {onNewLead && (
          <button
            type="button"
            onClick={() => onNewLead(stage.id)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
            aria-label={`Agregar lead a ${stage.name}`}
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}

'use client'

import { useOptimistic, useTransition } from 'react'
import { toast } from 'sonner'
import { moveLeadToStage } from '../server/actions'
import type { LeadSummary } from '../types'

type OptimisticMove = { leadId: string; toStageId: string }

export function useKanbanDnd(initialLeads: LeadSummary[]) {
  const [isPending, startTransition] = useTransition()
  const [optimisticLeads, applyOptimistic] = useOptimistic<LeadSummary[], OptimisticMove>(
    initialLeads,
    (state, { leadId, toStageId }) =>
      state.map((lead) =>
        lead.id === leadId ? { ...lead, stage_id: toStageId } : lead
      )
  )

  function handleDragEnd(leadId: string, toStageId: string) {
    const target = initialLeads.find((l) => l.id === leadId)
    if (!target || target.stage_id === toStageId) return
    startTransition(async () => {
      applyOptimistic({ leadId, toStageId })
      const result = await moveLeadToStage(leadId, toStageId)
      if (!result.ok) {
        toast.error('No se pudo mover el lead', { description: result.error })
      }
    })
  }

  return { optimisticLeads, handleDragEnd, isPending }
}

'use client'

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { MoreHorizontal, MessageCircle } from 'lucide-react'
import type { LeadSummary } from '../types'
import {
  formatDaysAgo,
  formatTrackLabel,
  getCountryFlag,
  getTrackColor,
} from '../lib/kanban-utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type Props = {
  lead: LeadSummary
  onClick?: (lead: LeadSummary) => void
  onArchive?: (leadId: string) => void
}

export function KanbanCard({ lead, onClick, onArchive }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: lead.id,
      data: { type: 'lead', leadId: lead.id, stageId: lead.stage_id },
    })

  const borderColor = lead.is_cold ? '#EF4444' : lead.stage_color ?? '#888888'
  const track = getTrackColor(lead.target_track)
  const flag = getCountryFlag(lead.country_iso)
  const schools = (lead.target_schools ?? []).slice(0, 2).join(', ')
  const daysLabel = lead.is_cold
    ? `${Math.max(1, lead.days_in_stage)}d sin act.`
    : formatDaysAgo(lead.last_contact_at)

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    borderLeftColor: borderColor,
    opacity: isDragging ? 0.4 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        if (isDragging) return
        // Evitar que el click se propague al dnd listener
        e.stopPropagation()
        onClick?.(lead)
      }}
      className="group relative rounded-md border border-zinc-200 bg-white p-3 shadow-sm transition hover:shadow-md border-l-[3px]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-semibold text-zinc-900">{lead.full_name}</div>
        <DropdownMenu>
          <DropdownMenuTrigger
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="rounded p-1 text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Menú del lead"
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault()
                onClick?.(lead)
              }}
            >
              Ver detalle
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault()
                onArchive?.(lead.id)
              }}
              className="text-red-600 focus:text-red-700"
            >
              Archivar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-1 text-xs text-zinc-500">
        <span className="mr-1">{flag}</span>
        <span>{lead.country_iso ?? '—'}</span>
        {schools && <span> · {schools}</span>}
      </div>

      {lead.target_track && (
        <div
          className="mt-2 inline-block rounded px-2 py-0.5 text-[11px] font-medium"
          style={{ color: track.text, backgroundColor: track.bg }}
        >
          {formatTrackLabel(lead.target_track)}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between">
        <span
          className={
            lead.is_cold
              ? 'text-xs font-medium text-red-500'
              : 'text-xs text-zinc-400'
          }
        >
          {daysLabel}
        </span>
        {lead.message_count > 0 && (
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
            <MessageCircle className="h-3 w-3" />
            {lead.message_count}
          </span>
        )}
      </div>
    </div>
  )
}

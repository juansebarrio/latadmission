'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import type { LeadSummary } from '../types'
import {
  formatTrackLabel,
  getCountryFlag,
  formatDaysAgo,
} from '../lib/kanban-utils'

type Props = {
  lead: LeadSummary | null
  onOpenChange: (open: boolean) => void
}

export function LeadDetailSheet({ lead, onOpenChange }: Props) {
  const open = lead !== null
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        {lead && (
          <>
            <SheetHeader>
              <SheetTitle>{lead.full_name}</SheetTitle>
              <SheetDescription>
                {getCountryFlag(lead.country_iso)} {lead.country_iso ?? '—'} ·{' '}
                Stage: {lead.stage_name}
              </SheetDescription>
            </SheetHeader>

            <Tabs defaultValue="info" className="mt-6 px-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="info">Info</TabsTrigger>
                <TabsTrigger value="messages" disabled>
                  Mensajes
                </TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="space-y-3 pt-4 text-sm">
                <Row label="Teléfono" value={lead.phone_e164 ?? '—'} />
                <Row label="Email" value={lead.email ?? '—'} />
                <Row
                  label="Track"
                  value={
                    lead.target_track ? (
                      <Badge variant="secondary">
                        {formatTrackLabel(lead.target_track)}
                      </Badge>
                    ) : (
                      '—'
                    )
                  }
                />
                <Row
                  label="Escuelas"
                  value={(lead.target_schools ?? []).join(', ') || '—'}
                />
                <Row label="Source" value={lead.source ?? '—'} />
                <Row
                  label="Días en stage"
                  value={`${lead.days_in_stage}d`}
                />
                <Row
                  label="Último contacto"
                  value={formatDaysAgo(lead.last_contact_at)}
                />
                {lead.is_cold && (
                  <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                    Atrasado
                  </Badge>
                )}
                {lead.notes && (
                  <div className="mt-4 rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700">
                    {lead.notes}
                  </div>
                )}
              </TabsContent>

              <TabsContent
                value="messages"
                className="py-8 text-center text-sm text-zinc-500"
              >
                Mensajes de WhatsApp se conectan en el módulo siguiente.
              </TabsContent>

              <TabsContent value="timeline" className="space-y-3 pt-4 text-sm">
                <TimelineItem
                  label="Lead creado"
                  date={lead.created_at}
                />
                <TimelineItem
                  label={`Stage actual: ${lead.stage_name}`}
                  date={lead.stage_changed_at}
                />
                {lead.last_contact_at && (
                  <TimelineItem
                    label="Último contacto"
                    date={lead.last_contact_at}
                  />
                )}
                <p className="pt-2 text-xs text-zinc-400">
                  Eventos detallados aparecen acá cuando se conecte el log de
                  lead_events.
                </p>
              </TabsContent>
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-xs uppercase tracking-wide text-zinc-400">
        {label}
      </span>
      <span className="text-right text-sm text-zinc-800">{value}</span>
    </div>
  )
}

function TimelineItem({ label, date }: { label: string; date: string }) {
  const formatted = new Date(date).toLocaleString('es', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  return (
    <div className="flex items-start gap-3 border-l-2 border-zinc-200 pl-3">
      <div>
        <div className="text-sm text-zinc-800">{label}</div>
        <div className="text-xs text-zinc-400">{formatted}</div>
      </div>
    </div>
  )
}

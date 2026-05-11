'use client'

import { useEffect, useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { NewLeadSchema, type NewLeadInput } from '../lib/schemas'
import { createLead } from '../server/actions'
import type { LeadStage } from '../types'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  stages: LeadStage[]
  defaultStageId?: string | null
}

const COUNTRIES = ['MX', 'PE', 'CO', 'AR', 'CL', 'BR', 'EC', 'UY']
const SOURCES: Array<NewLeadInput['source']> = ['linkedin', 'web', 'referral', 'manual']
const TRACKS: Array<NonNullable<NewLeadInput['target_track']>> = [
  'essential',
  'standard',
  'comprehensive',
]

export function NewLeadDialog({ open, onOpenChange, stages, defaultStageId }: Props) {
  const [isPending, startTransition] = useTransition()
  const [schoolsRaw, setSchoolsRaw] = useState('')

  const firstStageId = defaultStageId ?? stages[0]?.id ?? ''

  const form = useForm<NewLeadInput>({
    resolver: zodResolver(NewLeadSchema),
    defaultValues: {
      full_name: '',
      phone_e164: '',
      email: '',
      country_iso: 'MX',
      source: 'linkedin',
      target_track: undefined,
      target_schools: [],
      stage_id: firstStageId,
      notes: '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        full_name: '',
        phone_e164: '',
        email: '',
        country_iso: 'MX',
        source: 'linkedin',
        target_track: undefined,
        target_schools: [],
        stage_id: defaultStageId ?? stages[0]?.id ?? '',
        notes: '',
      })
      setSchoolsRaw('')
    }
  }, [open, defaultStageId, stages, form])

  function onSubmit(values: NewLeadInput) {
    const schools = schoolsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    startTransition(async () => {
      const result = await createLead({ ...values, target_schools: schools })
      if (result.ok) {
        toast.success('Lead creado')
        onOpenChange(false)
      } else {
        toast.error('No se pudo crear el lead', { description: result.error })
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Nuevo lead</DialogTitle>
          <DialogDescription>
            Cargá la información básica. El teléfono debe estar en formato internacional (E.164).
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div className="col-span-2">
            <Label htmlFor="full_name">Nombre completo</Label>
            <Input
              id="full_name"
              {...form.register('full_name')}
              placeholder="Diego Salazar"
            />
            {form.formState.errors.full_name && (
              <p className="mt-1 text-xs text-red-600">
                {form.formState.errors.full_name.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="phone_e164">Teléfono</Label>
            <Input
              id="phone_e164"
              {...form.register('phone_e164')}
              placeholder="+5491123456789"
            />
            {form.formState.errors.phone_e164 && (
              <p className="mt-1 text-xs text-red-600">
                {form.formState.errors.phone_e164.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email (opcional)</Label>
            <Input
              id="email"
              type="email"
              {...form.register('email')}
              placeholder="diego@mail.com"
            />
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-red-600">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div>
            <Label>País</Label>
            <Select
              value={form.watch('country_iso')}
              onValueChange={(v) => form.setValue('country_iso', v ?? '')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Source</Label>
            <Select
              value={form.watch('source')}
              onValueChange={(v) =>
                form.setValue('source', (v ?? 'manual') as NewLeadInput['source'])
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SOURCES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Track</Label>
            <Select
              value={form.watch('target_track') ?? ''}
              onValueChange={(v) =>
                form.setValue(
                  'target_track',
                  (v ? v : undefined) as NewLeadInput['target_track']
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="(sin definir)" />
              </SelectTrigger>
              <SelectContent>
                {TRACKS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Stage</Label>
            <Select
              value={form.watch('stage_id')}
              onValueChange={(v) => form.setValue('stage_id', v ?? '')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {stages.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.position.toString().padStart(2, '0')} · {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Label htmlFor="schools">Escuelas (separadas por coma)</Label>
            <Input
              id="schools"
              value={schoolsRaw}
              onChange={(e) => setSchoolsRaw(e.target.value)}
              placeholder="Wharton, Booth"
            />
          </div>

          <div className="col-span-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              {...form.register('notes')}
              rows={3}
              placeholder="Contexto, referencias, lo que sea relevante."
            />
          </div>

          <DialogFooter className="col-span-2 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Creando…' : 'Crear lead'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { z } from 'zod'

export const NewLeadSchema = z.object({
  full_name: z.string().min(2, 'Nombre requerido'),
  phone_e164: z
    .string()
    .regex(/^\+[1-9]\d{7,14}$/, 'Formato: +5491123456789'),
  email: z
    .string()
    .email('Email inválido')
    .optional()
    .or(z.literal('')),
  country_iso: z
    .string()
    .length(2, 'Código ISO de 2 letras')
    .transform((s) => s.toUpperCase()),
  source: z.enum(['linkedin', 'web', 'referral', 'manual']),
  target_track: z.enum(['essential', 'standard', 'comprehensive']).optional(),
  target_schools: z.array(z.string()).optional(),
  stage_id: z.string().uuid('stage_id inválido'),
  notes: z.string().optional(),
})

export type NewLeadInput = z.input<typeof NewLeadSchema>
export type NewLeadParsed = z.output<typeof NewLeadSchema>

---
name: feature
description: Use when creating a new feature folder under src/features/. Covers folder structure, naming conventions, where each piece of code lives, and how to export correctly.
---

# Feature Skill · LatAdmissions

## Estructura de una feature

Cada feature vive en `src/features/<nombre>/` con esta estructura:

```
src/features/leads/
├── components/       # Componentes React específicos de esta feature
│   ├── LeadCard.tsx
│   ├── LeadForm.tsx
│   └── LeadDetail.tsx
├── hooks/            # Custom hooks (client-side)
│   ├── useLeads.ts
│   └── useLead.ts
├── lib/              # Funciones puras, lógica de negocio (sin side effects)
│   ├── cold-detection.ts
│   └── phone-normalizer.ts
├── server/           # Código server-only: queries, server actions, mutations
│   ├── queries.ts    # Funciones que leen de la DB
│   └── actions.ts    # Server Actions de Next.js
├── types.ts          # Tipos de TypeScript de esta feature
└── index.ts          # Exports públicos de la feature
```

## Reglas

- **Componentes** en `components/` son específicos de esta feature. Componentes compartidos van en `src/components/`.
- **Server code** (queries, actions) solo se importa desde Server Components o Server Actions — nunca desde `'use client'` directamente.
- **`lib/`** es pura lógica, sin side effects. Testeable sin mocks.
- **`index.ts`** exporta solo lo que otras features o páginas necesitan. Lo interno es privado.
- **`types.ts`** define los tipos de dominio. Los tipos de DB vienen de `@/types/database`.

## Ejemplo de types.ts

```typescript
// src/features/leads/types.ts
import type { Database } from '@/types/database'

export type Lead = Database['public']['Tables']['leads']['Row']
export type LeadInsert = Database['public']['Tables']['leads']['Insert']
export type LeadUpdate = Database['public']['Tables']['leads']['Update']

export type LeadWithStage = Lead & {
  stage: { name: string; color: string | null }
  is_cold: boolean
  days_in_stage: number
  message_count: number
}

export type LeadStage = Database['public']['Tables']['lead_stages']['Row']
```

## Ejemplo de server/actions.ts (Server Actions)

```typescript
'use server'
import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const CreateLeadSchema = z.object({
  full_name: z.string().min(1),
  phone_e164: z.string().regex(/^\+[1-9]\d{7,14}$/),
  // ...
})

export async function createLead(formData: FormData) {
  const parsed = CreateLeadSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten() }

  const supabase = await createServerClient()
  const { error } = await supabase.from('leads').insert(parsed.data)
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return { error: null }
}
```

## Ejemplo de index.ts

```typescript
// src/features/leads/index.ts
export { LeadCard } from './components/LeadCard'
export { LeadForm } from './components/LeadForm'
export { useLeads } from './hooks/useLeads'
export { createLead, updateLead, archiveLead } from './server/actions'
export type { Lead, LeadWithStage, LeadStage } from './types'
// NO exportar funciones internas de lib/ o queries de server/ a menos que
// sean necesarias fuera de la feature
```

## Gotchas

- No importar código de `server/` en archivos con `'use client'` — Next.js tira error de build
- Los hooks en `hooks/` se ejecutan en el cliente — si necesitás datos del servidor, usar React Server Components o fetch en el servidor
- Evitar circular imports entre features — si dos features se necesitan mutuamente, el tipo compartido va en `src/types/`

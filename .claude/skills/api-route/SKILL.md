---
name: api-route
description: Use when creating a new API route in Next.js App Router. Covers file structure, Zod validation, RLS-aware Supabase client, error handling, and response format.
---

# API Route Skill · LatAdmissions

## File location

`src/app/api/[resource]/route.ts`

For nested resources: `src/app/api/leads/[id]/messages/route.ts`

## Standard structure

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'

// Zod schema for the request body
const RequestSchema = z.object({
  field: z.string().min(1),
  // ...
})

export async function POST(request: NextRequest) {
  try {
    // 1. Parse and validate input
    const body = await request.json()
    const parsed = RequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { data: null, error: 'Datos inválidos', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    // 2. Get RLS-aware Supabase client
    const supabase = await createServerClient()

    // 3. Verify auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { data: null, error: 'No autenticado' },
        { status: 401 }
      )
    }

    // 4. Business logic
    const { data, error } = await supabase
      .from('table')
      .insert({ ...parsed.data })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data, error: null }, { status: 201 })

  } catch (err) {
    console.error('[api/resource/POST]', err)
    return NextResponse.json(
      { data: null, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
```

## Response format — siempre `{ data, error }`

```typescript
// ✅ Éxito
{ data: T, error: null }

// ✅ Error de validación (400)
{ data: null, error: 'Mensaje legible', details?: ZodFlattenedErrors }

// ✅ Error de negocio (4xx)
{ data: null, error: 'Mensaje legible para el usuario' }

// ✅ Error interno (500)
{ data: null, error: 'Error interno del servidor' }
```

## Webhook route (WhatsApp)

Para el webhook de WhatsApp, hay que validar el signature de Meta antes de procesar:

```typescript
import { validateWhatsAppSignature } from '@/lib/whatsapp/signature'

export async function POST(request: NextRequest) {
  const rawBody = await request.text()
  const signature = request.headers.get('x-hub-signature-256') ?? ''

  if (!validateWhatsAppSignature(rawBody, signature)) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  // Procesar con Trigger.dev (no bloqueante)
  const payload = JSON.parse(rawBody)
  await whatsappJob.trigger({ payload })

  return new NextResponse('OK', { status: 200 })
}
```

## Reglas

- **Siempre** validar input con Zod antes de cualquier operación
- **Nunca** devolver mensajes de error de la DB directo al cliente (pueden filtrar info)
- **Nunca** usar el `service_role_key` en routes que reciben requests de usuarios — usar el client RLS-aware
- **Siempre** loguear con contexto: `console.error('[api/leads/POST]', err)`
- **Nunca** hacer operaciones blocking largas en una API route — usar Trigger.dev jobs

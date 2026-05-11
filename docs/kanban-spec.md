# Kanban Spec · Pipeline de Leads

> Spec de implementación para la feature `src/features/kanban/`. Leer junto al mockup de referencia (ver más abajo) y al database-schema.md. Esta es la pantalla principal del dashboard — la más importante de la fase 1.

---

## Referencia visual

El mockup de referencia está en `docs/kanban-mockup.png`. Úsalo como guía de layout y card design. Las diferencias con el mockup son:

- El mockup muestra el programa de 7 pasos de **clientes activos**. Nosotros construimos el pipeline de **leads** (captación de ventas).
- Los stages son distintos (ver abajo).
- El resto del layout, card design y filtros se mantiene igual.

---

## Stages del pipeline de leads

Los stages se guardan en la tabla `lead_stages` y son configurables. Los defaults que se crean al onboarding son:

| position | name | color | is_terminal | cold_threshold_days |
|---|---|---|---|---|
| 1 | Contactado | #6B8CFF | false | 7 |
| 2 | Conectado | #7A9DFF | false | 5 |
| 3 | Conversando | #8B6FFF | false | 7 |
| 4 | Call agendada | #A67AFF | false | 3 |
| 5 | Call hecha | #5DC7E0 | false | 5 |
| 6 | Propuesta enviada | #5DC7E0 | false | 7 |
| 7 | Cliente firmado | #3aa03a | true | null |
| 8 | Frío | #888888 | true | null |

Los stages `is_terminal = true` se muestran al final del kanban. El badge de "atrasado" aplica solo a stages con `is_cold_eligible = true`.

---

## Librerías a instalar

```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install date-fns
```

> `lucide-react` ya viene con shadcn.

---

## Árbol de componentes

```
src/features/kanban/
├── components/
│   ├── KanbanBoard.tsx         ← Client Component raíz (DndContext vive acá)
│   ├── KanbanColumn.tsx        ← Una columna (stage)
│   ├── KanbanColumnHeader.tsx  ← Header de columna con nombre, count, badge
│   ├── KanbanCard.tsx          ← Card de un lead (SortableItem)
│   ├── KanbanFiltersBar.tsx    ← Barra de filtros con búsqueda y dropdowns
│   ├── KanbanEmptyColumn.tsx   ← Estado vacío de una columna
│   └── NewLeadButton.tsx       ← Botón + Nuevo lead
├── hooks/
│   ├── useKanbanDnd.ts         ← Lógica de drag & drop con useOptimistic
│   └── useKanbanFilters.ts     ← Lectura/escritura de filtros en URL params
├── lib/
│   └── kanban-utils.ts         ← Helpers: groupLeadsByStage, countCold, etc.
├── server/
│   ├── queries.ts              ← fetchKanbanData (stages + leads grouped)
│   └── actions.ts              ← moveLeadToStage, createLead, archiveLead
├── types.ts
└── index.ts
```

**El Server Component que orquesta todo** vive en `src/app/dashboard/page.tsx` (o `src/app/dashboard/(pipeline)/page.tsx`). Ese fetchea los datos y le pasa todo a `KanbanBoard`.

---

## Data flow

### Qué se fetchea

```typescript
// server/queries.ts
import { createServerClient } from '@/lib/supabase/server'
import type { KanbanData } from '../types'

export async function fetchKanbanData(): Promise<KanbanData> {
  const supabase = await createServerClient()

  // Stages en orden
  const { data: stages } = await supabase
    .from('lead_stages')
    .select('*')
    .order('position')

  // Leads con el resumen via la view lead_with_summary
  const { data: leads } = await supabase
    .from('lead_with_summary')
    .select('*')
    .is('archived_at', null)     // solo leads activos
    .order('internal_priority', { ascending: false })
    .order('created_at', { ascending: false })

  return {
    stages: stages ?? [],
    leads: leads ?? [],
  }
}
```

### Tipos

```typescript
// types.ts
import type { Database } from '@/types/database'

export type LeadStage = Database['public']['Tables']['lead_stages']['Row']

// lead_with_summary es una view, su tipo se obtiene de:
// Database['public']['Views']['lead_with_summary']['Row']
export type LeadSummary = Database['public']['Views']['lead_with_summary']['Row']

export type KanbanData = {
  stages: LeadStage[]
  leads: LeadSummary[]
}

export type LeadsByStage = Map<string, LeadSummary[]>
```

---

## Contenido de cada card

Basado en el mockup. De arriba a abajo:

```
┌──────────────────────────────┐
│ Diego Salazar          [···] │  ← nombre + kebab menu
│ 🇵🇪 PE · Wharton, Booth      │  ← flag + country + schools (máx 2)
│ [Comprehensive]              │  ← track badge (texto, sin fondo)
│                              │
│ 8d sin act.            [WA2] │  ← cold label O días en stage + WhatsApp count
└──────────────────────────────┘
```

**Reglas de la card:**

- `full_name` — bold, 14px
- Flag emoji: 🇲🇽 MX · escuelas | usar función para mapear `country_iso` → flag emoji
- `target_track`: "Essential" | "Standard" | "Comprehensive" — texto pequeño, color según track (azul, violeta, turquesa)
- `target_schools`: máx 2 escuelas separadas por coma, texto pequeño gris
- Si `is_cold = true`: mostrar `Xd sin act.` en rojo en lugar del contador de días normal
- Si `is_cold = false`: mostrar `Xd` (días en stage) en gris
- WhatsApp badge: si `message_count > 0`, mostrar ícono de WhatsApp + número en esquina inferior derecha
- Borde izquierdo de la card: color del stage (`stage_color`) — 3px sólido
- Si `is_cold = true`: borde izquierdo rojo `#EF4444` en lugar del color del stage
- Kebab menu (···): Editar, Ver historial, Mover a frío, Archivar

**Colores de track:**
```typescript
const trackColors = {
  essential:     { text: '#6B8CFF', bg: 'rgba(107,140,255,0.08)' },
  standard:      { text: '#8B6FFF', bg: 'rgba(139,111,255,0.08)' },
  comprehensive: { text: '#5DC7E0', bg: 'rgba(93,199,224,0.08)' },
}
```

**Mapa de países a flags:**
```typescript
const countryFlags: Record<string, string> = {
  MX: '🇲🇽', PE: '🇵🇪', CO: '🇨🇴', AR: '🇦🇷',
  CL: '🇨🇱', BR: '🇧🇷', EC: '🇪🇨', UY: '🇺🇾',
  VE: '🇻🇪', BO: '🇧🇴', PY: '🇵🇾', CR: '🇨🇷',
}
```

---

## Header de cada columna

```
01 · Contactado
2 leads  •  1 atrasado     [+]
```

- Número de position + nombre del stage
- Count de leads en esa columna
- Badge rojo de atrasados si `count > 0`
- Botón [+] para nuevo lead directo en ese stage

---

## Drag & Drop

Usar `@dnd-kit/core` + `@dnd-kit/sortable`. El lead se puede:
- Arrastrar entre columnas (cambiar de stage)
- Reordenar dentro de una columna (cambiar `internal_priority`)

**Patrón con `useOptimistic`:**

```typescript
// hooks/useKanbanDnd.ts
'use client'
import { useOptimistic, useTransition } from 'react'
import { moveLeadToStage } from '../server/actions'

export function useKanbanDnd(initialLeads: LeadSummary[]) {
  const [isPending, startTransition] = useTransition()
  const [optimisticLeads, applyOptimistic] = useOptimistic(
    initialLeads,
    (state, { leadId, toStageId }: { leadId: string; toStageId: string }) =>
      state.map(l => l.id === leadId ? { ...l, stage_id: toStageId } : l)
  )

  function handleDragEnd(leadId: string, toStageId: string) {
    applyOptimistic({ leadId, toStageId })
    startTransition(async () => {
      await moveLeadToStage(leadId, toStageId)
    })
  }

  return { optimisticLeads, handleDragEnd, isPending }
}
```

**Server Action:**

```typescript
// server/actions.ts
'use server'
import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function moveLeadToStage(leadId: string, stageId: string) {
  const supabase = await createServerClient()
  const { error } = await supabase
    .from('leads')
    .update({ stage_id: stageId })
    .eq('id', leadId)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard')
}
```

---

## Filtros (KanbanFiltersBar)

Los filtros viven en los URL search params para que sean bookmarkeables y funcionen con el Server Component.

**URL params:**
- `q` — búsqueda por nombre
- `country` — ISO code o "all"
- `track` — "essential" | "standard" | "comprehensive" | "all"
- `cold` — "true" | undefined
- `stage` — stage_id para highlight (cuando se llega desde notificación)

**Filtros en la UI (de izquierda a derecha):**

1. Search input con ícono de lupa
2. Dropdown "Todos los tracks" → Essential / Standard / Comprehensive / Todos
3. Dropdown "Todos los países" → MX / PE / CO / AR / Todos
4. Toggle pill "Solo atrasados" — se activa y se pone en color destacado cuando hay filtro activo

**El filtrado se aplica del lado del cliente** sobre los datos ya cargados (no hace un nuevo fetch). Es instántaneo y suficiente para el volumen de ~50 leads.

```typescript
// hooks/useKanbanFilters.ts
'use client'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useCallback } from 'react'
import type { LeadSummary } from '../types'

export function useKanbanFilters(leads: LeadSummary[]) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const q       = searchParams.get('q') ?? ''
  const country = searchParams.get('country') ?? 'all'
  const track   = searchParams.get('track') ?? 'all'
  const coldOnly = searchParams.get('cold') === 'true'

  const setFilter = useCallback((key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === null || value === 'all') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }, [searchParams, router, pathname])

  const filteredLeads = leads.filter(lead => {
    if (q && !lead.full_name.toLowerCase().includes(q.toLowerCase())) return false
    if (country !== 'all' && lead.country_iso !== country) return false
    if (track !== 'all' && lead.target_track !== track) return false
    if (coldOnly && !lead.is_cold) return false
    return true
  })

  return { filteredLeads, q, country, track, coldOnly, setFilter }
}
```

---

## Modal "Nuevo lead"

Usar `shadcn/Dialog`. Se abre al hacer click en "+ Nuevo lead" del header global o en el [+] de una columna específica (en ese caso pre-selecciona el stage).

**Campos del form:**

```typescript
const NewLeadSchema = z.object({
  full_name:     z.string().min(2, 'Nombre requerido'),
  phone_e164:    z.string().regex(/^\+[1-9]\d{7,14}$/, 'Formato: +5491123456789'),
  email:         z.string().email().optional().or(z.literal('')),
  country_iso:   z.string().length(2),
  source:        z.enum(['linkedin', 'web', 'referral', 'manual']),
  target_track:  z.enum(['essential', 'standard', 'comprehensive']).optional(),
  target_schools: z.array(z.string()).optional(),
  stage_id:      z.string().uuid(),  // pre-filled si viene de columna
  notes:         z.string().optional(),
})
```

Layout del modal: dos columnas en desktop, una en mobile. Campos en orden lógico. Submit llama a Server Action `createLead`.

---

## Panel detalle del lead (Sheet)

Usar `shadcn/Sheet` abierto desde la derecha. Se abre al hacer click en una card.

**Contenido del Sheet (tabs):**

1. **Info** — todos los datos del lead, editable inline o con "Editar" button
2. **Mensajes** — historial de WhatsApp (implementar en la sesión de WhatsApp)
3. **Timeline** — eventos del lead (stage changes, notas) de `lead_events`

En fase 1, implementar solo Tab 1 (Info) y Tab 3 (Timeline). Tab 2 (Mensajes) queda como placeholder.

---

## Layout general del dashboard

```
┌─ Sidebar (240px) ─┬─────── Main (flex-1) ──────────────────────┐
│ Logo LatAdmissions │  Header: título + search + "Nuevo lead"    │
│                    │  ─────────────────────────────────────────  │
│ ▶ Pipeline         │  Tabs: Kanban | Evaluación | Próximas calls │
│   Clientes         │  ─────────────────────────────────────────  │
│   Cola IA  [·3]    │  Filters bar                               │
│   Métricas         │  ─────────────────────────────────────────  │
│   Referidos        │  Kanban columns (scroll horizontal)        │
│   Configuración    │                                             │
│                    │                                             │
│ ─────────────────  │                                             │
│ Mariano Caro       │                                             │
│ Founder     [→]    │                                             │
└────────────────────┴─────────────────────────────────────────────┘
```

**El kanban hace scroll horizontal** si las columnas no caben en pantalla. Cada columna tiene ancho fijo (260-280px) y scroll vertical independiente.

**"Cola IA" en el sidebar** aparece en fase 1 pero con badge vacío y la ruta deshabilitada (grayed out). El badge se llenará cuando exista el módulo 2 de IA.

---

## Estados y edge cases a manejar

| Situación | Comportamiento |
|---|---|
| 0 leads en una columna | Estado vacío con icono + "Arrastrá un lead acá" |
| Drag sobre columna terminal | Mostrar indicador visual de confirmación (es un estado definitivo) |
| Drag fallido (error de red) | Revertir el optimistic update, mostrar toast de error |
| Lead con is_cold = true | Borde rojo, texto "Xd sin act." en rojo, sale en filtro de atrasados |
| Búsqueda sin resultados | Mensaje "No hay leads que coincidan" en el área del kanban |
| Stage sin color definido | Fallback a color neutro `#888888` |
| Teléfono sin formato E.164 | Mostrar sin WhatsApp badge, loguear warning |

---

## Seed de leads para desarrollo

Crear en `supabase/seed.sql` con 12 leads de prueba distribuidos en las columnas, con nombres latinoamericanos, países variados y algunos marcados como fríos.

```sql
-- Seed de leads de desarrollo (NO ejecutar en producción)
insert into leads (user_id, stage_id, full_name, phone_e164, country_iso, 
                   source, target_track, target_schools, last_contact_at)
select 
  u.id,
  s.id,
  name,
  phone,
  country,
  source,
  track,
  schools,
  contact_at
from app_users u
cross join lead_stages s
cross join (values
  ('Pedro Almeida',   '+5491123456789', 'AR', 'linkedin', 'comprehensive', array['Wharton', 'Booth'],      now() - interval '3 days'),
  ('Sofia Martínez',  '+573001234567',  'CO', 'referral',  'standard',       array['Kellogg', 'Tuck'],      now() - interval '1 day'),
  ('Diego Salazar',   '+51987654321',   'PE', 'linkedin', 'comprehensive', array['Wharton'],               now() - interval '8 days'),
  ('Lucía Fernández', '+5491198765432', 'AR', 'web',       'standard',       array['Booth'],                now() - interval '4 days'),
  ('Felipe Rojas',    '+573109876543',  'CO', 'linkedin', 'essential',      array['Kellogg'],              now() - interval '5 days'),
  ('Valeria López',   '+521234567890',  'MX', 'linkedin', 'standard',       array['Wharton'],              now() - interval '2 days'),
  ('Jorge Reyes',     '+51912345678',   'PE', 'referral',  'comprehensive', array['Stanford'],             now() - interval '7 days'),
  ('María Ortiz',     '+5491145678901', 'AR', 'linkedin', 'comprehensive', array['Booth', 'Kellogg'],     now() - interval '9 days'),
  ('Tomás Herrera',   '+521098765432',  'MX', 'linkedin', 'standard',       array['MIT'],                  now() - interval '3 days'),
  ('Rocío Mendoza',   '+573201234567',  'CO', 'web',       'comprehensive', array['Kellogg'],              now() - interval '1 day'),
  ('Andrés Vega',     '+521567890123',  'MX', 'linkedin', 'standard',       array['MIT', 'Tuck'],          now() - interval '2 days'),
  ('Carlos Gutiérrez','+521234509876',  'MX', 'linkedin', 'comprehensive', array['Stanford', 'MIT'],      now() - interval '5 days')
) as t(name, phone, country, source, track, schools, contact_at)
where s.position = 1  -- todos en "Contactado" al principio, después moverlos
limit 12;
```

---

## Checklist de la feature completa

- [ ] `KanbanBoard` renderiza todas las columnas con sus leads
- [ ] Drag & drop entre columnas funciona con optimistic update
- [ ] El stage del lead se actualiza en Supabase cuando se suelta
- [ ] Revert del optimistic si la Server Action falla
- [ ] Cards muestran: nombre, flag+país+escuelas, track badge, días en stage
- [ ] Leads fríos se marcan con borde rojo y texto "Xd sin act."
- [ ] Filtro de búsqueda funciona al escribir (client-side)
- [ ] Filtro de país funciona
- [ ] Filtro de track funciona
- [ ] Toggle "Solo atrasados" funciona
- [ ] Botón "+ Nuevo lead" abre modal con form validado con Zod
- [ ] Server Action `createLead` crea el lead y recarga el kanban
- [ ] Click en card abre Sheet con tab de Info
- [ ] Tab Timeline en Sheet muestra eventos del lead
- [ ] Estado vacío de columna se ve bien
- [ ] Scroll horizontal del kanban funciona en pantallas chicas
- [ ] TypeScript: sin `any`, sin errores de tipos
- [ ] Tests: `moveLeadToStage` con lead inexistente, `createLead` con datos inválidos

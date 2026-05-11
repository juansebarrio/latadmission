# Prompt · Sesión Kanban de Leads

Pegá esto en Claude Code al arrancar la sesión del kanban.
Asumimos que el setup inicial (auth, Supabase client, middleware, migration 001) ya está hecho.

---

```
Vamos a construir el kanban de leads — la pantalla principal del dashboard.

Antes de empezar, leé estos archivos en orden:
1. CLAUDE.md — contexto general y reglas técnicas
2. docs/kanban-spec.md — spec completo: componentes, data flow, card content, drag & drop
3. docs/kanban-mockup.png — referencia visual del diseño (miralo con cuidado)
4. docs/database-schema.md — tablas que vamos a usar: lead_stages, leads, lead_with_summary

Cuando termines, confirmame:
1. ¿Qué librerías necesitamos instalar antes de empezar?
2. ¿Cuál es el árbol de componentes que vamos a construir?
3. ¿Dónde vive el Server Component que fetchea los datos?
4. ¿Qué muestra exactamente cada card de lead?
5. ¿Cómo funciona el optimistic update del drag & drop?

---

TAREA — Kanban de leads completo. Dividido en partes. Planificá antes de codear cada una.

PARTE 1 — Setup y data layer

A) Instalar dependencias:
   npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
   npm install date-fns

B) Crear la feature folder completa:
   /new-feature kanban
   Estructura según el spec (components/, hooks/, lib/, server/, types.ts, index.ts)

C) Crear los tipos (types.ts):
   - LeadStage (de Database)
   - LeadSummary (de la view lead_with_summary de Database)
   - KanbanData { stages, leads }
   - LeadsByStage = Map<string, LeadSummary[]>

D) Crear server/queries.ts:
   - fetchKanbanData() que fetchea stages ordenados por position y leads de lead_with_summary
   - Solo leads donde archived_at IS NULL
   - Ordenados por internal_priority DESC, created_at DESC

E) Crear lib/kanban-utils.ts con estas funciones puras:
   - groupLeadsByStage(leads, stages): LeadsByStage
   - countColdLeads(leads): number
   - getCountryFlag(countryIso: string): string (mapa de ISO → emoji flag)
   - formatDaysAgo(date: string): string (usando date-fns, ej: "3d", "hoy")
   - getTrackColor(track: string): { text: string; bg: string }

PARTE 2 — Componentes base (sin drag & drop todavía)

F) KanbanCard.tsx:
   - Muestra todos los campos del spec: nombre, flag+país+escuelas, track badge, días/cold indicator
   - Borde izquierdo con el color del stage (o rojo si is_cold)
   - Kebab menu con: Editar, Ver historial, Mover a frío, Archivar
   - WhatsApp badge si message_count > 0
   - onClick prop para abrir el Sheet de detalle

G) KanbanColumnHeader.tsx:
   - Número de position + nombre del stage
   - Count de leads en esa columna
   - Badge rojo "X atrasados" si hay leads fríos
   - Botón [+] que llama a onNewLead(stageId)

H) KanbanEmptyColumn.tsx:
   - Estado vacío elegante: icono + texto "Sin leads en esta etapa"
   - Área visible para soltar cards (importante para D&D)

I) KanbanColumn.tsx:
   - Usa KanbanColumnHeader + lista de KanbanCard + KanbanEmptyColumn
   - Ancho fijo de 270px
   - Scroll vertical si hay muchas cards
   - Fondo ligeramente distinto al área principal

J) KanbanFiltersBar.tsx:
   - Search input con ícono lupa (debounce de 300ms)
   - Dropdown de track: Todos | Essential | Standard | Comprehensive
   - Dropdown de país: Todos | MX | PE | CO | AR | ...
   - Toggle pill "Solo atrasados" que se activa en color cuando hay filter activo
   - Todo usando useKanbanFilters hook (ver spec)
   - Los filtros viven en URL search params

K) KanbanBoard.tsx (sin drag & drop aún):
   - Client Component
   - Recibe stages y leads como props
   - Usa useKanbanFilters para el filtrado client-side
   - Renderiza KanbanFiltersBar + columnas en flex horizontal con overflow-x-auto
   - Pasa handlers de click a KanbanCard

L) Dashboard page (src/app/dashboard/page.tsx):
   - Server Component
   - Llama fetchKanbanData()
   - Renderiza KanbanBoard con los datos
   - Header: "X leads en proceso", botón global "Nuevo lead", search

Verificación después de L: el kanban se ve, las cards muestran datos correctos, los filtros funcionan. Hacer commit.

PARTE 3 — Drag & drop

M) Crear hooks/useKanbanDnd.ts:
   - useOptimistic para mover leads entre columnas
   - useTransition para el Server Action
   - handleDragEnd que llama applyOptimistic + moveLeadToStage
   - handleDragOver para el feedback visual durante el drag

N) Crear server/actions.ts con moveLeadToStage(leadId, stageId):
   - Server Action con 'use server'
   - Valida que el leadId y stageId existen
   - Update en Supabase
   - revalidatePath('/dashboard')
   - Si es un stage terminal, loguear un lead_event de tipo 'stage_changed'

O) Integrar D&D en KanbanBoard.tsx:
   - Envolver con DndContext de @dnd-kit/core
   - Configurar SortableContext en cada columna
   - Usar useKanbanDnd hook
   - Feedback visual mientras se arrastra (overlay semi-transparente)
   - Toast de error si el Server Action falla (shadcn toast)

Verificación después de O: se puede arrastrar un lead entre columnas, el cambio es instantáneo (optimistic) y se persiste en Supabase. Hacer commit.

PARTE 4 — Modal nuevo lead + Sheet detalle

P) NewLeadDialog.tsx (shadcn Dialog):
   - Form con react-hook-form + zod (schema en el spec)
   - Campos: nombre, teléfono (E.164), email opcional, país, source, track, escuelas, stage (pre-filled si viene de columna), notas
   - Validación en tiempo real
   - Llama Server Action createLead
   - Al crear exitosamente: cerrar modal + toast de éxito

Q) createLead Server Action:
   - Valida con el mismo schema Zod del form
   - Normaliza el teléfono a E.164 si no lo está
   - Insert en leads
   - Crea lead_event de tipo 'created'
   - revalidatePath('/dashboard')

R) LeadDetailSheet.tsx (shadcn Sheet, lado derecho):
   - Abre al hacer click en una card
   - Tab 1 "Info": todos los campos del lead, modo lectura con botón "Editar"
   - Tab 2 "Mensajes": placeholder "WhatsApp se conecta en el siguiente módulo"
   - Tab 3 "Timeline": lista de lead_events ordenados por created_at DESC
   - Cada evento tiene: ícono por tipo, descripción, fecha relativa

Verificación después de R: se puede crear un lead nuevo, aparece en el kanban, se puede hacer click para ver el detalle. Hacer commit.

PARTE 5 — Seed y polish

S) supabase/seed.sql con 12 leads de prueba:
   - Nombres latinoamericanos variados
   - Países: MX, PE, CO, AR
   - Distribuidos en distintos stages
   - Algunos con last_contact_at hace > 7 días (para tener leads fríos visibles)
   - correr: supabase db reset

T) Polish visual:
   - Verificar que el layout sea igual al mockup de referencia (docs/kanban-mockup.png)
   - Scroll horizontal del kanban en pantallas chicas
   - Columnas terminales (Cliente firmado, Frío) visualmente diferenciadas (opacidad ligeramente menor)
   - Loading skeleton mientras carga (shadcn Skeleton)
   - Responsive básico: en mobile, mostrar solo la columna activa o un summary

U) Tests:
   - kanban-utils.test.ts: groupLeadsByStage, countColdLeads, getCountryFlag
   - actions.test.ts: moveLeadToStage con leadId inválido debería throw

---

REGLAS PARA ESTA SESIÓN:
- Plan de 3-5 líneas antes de cada parte (A, B, C...), esperá mi OK
- No empezar una parte hasta que la anterior pase el type-check
- Commits después de cada parte verificada: "feat: [A] kanban types y queries", etc.
- Si encontrás algo en el spec que contradice el schema o CLAUDE.md, preguntame
- Si hay una decisión de UX no cubierta en el spec, tomá la más simple y anotala en docs/decisions.md
- El mockup en docs/kanban-mockup.png es la referencia visual. Si hay duda de diseño, el mockup manda.

Al final de la sesión, contame:
1. Qué partes quedaron completas y verificadas
2. Qué partes quedaron pendientes para la próxima sesión
3. Qué decisiones tomaste que no estaban en el spec
```

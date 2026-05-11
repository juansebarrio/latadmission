# Paquete de arranque · LatAdmissions × JS80

Este paquete contiene todo lo necesario para arrancar el desarrollo de fase 1 del proyecto LatAdmissions con Claude Code, sin tener que improvisar nada.

## Cómo usar este paquete

### Paso 1 · Pre-build (3-4 días)

Antes de tocar código, completá el setup-checklist.

**Archivos que vas a usar:**
- `docs/setup-checklist.md` · cuentas externas, lo que tarda en aprobarse, costos mensuales
- `docs/business-context.md` · contexto del cliente para tenerlo a mano

**Lo más urgente:** arrancar el día 1 la aprobación de WhatsApp Business API en Meta. Tarda 5-10 días y es el bloqueador crítico.

### Paso 2 · Crear el repo

Creá el repo en GitHub (`latadmissions`, privado) y poné estos archivos en su lugar:

```
latadmissions/
├── CLAUDE.md                       ← raíz del repo
├── docs/
│   ├── business-context.md
│   ├── database-schema.md
│   ├── development-roadmap.md
│   └── setup-checklist.md
└── prompts/
    └── INITIAL_PROMPT.md           ← tu primer prompt para Claude Code
```

Commiteá todo a `main`.

### Paso 3 · Primera sesión Claude Code

Abrí Claude Code en la carpeta del repo (`claude` en terminal) y pegá el prompt de `prompts/INITIAL_PROMPT.md`.

Claude va a:
1. Leer `CLAUDE.md`, `business-context.md`, `database-schema.md` y `development-roadmap.md`
2. Confirmar que entendió el scope
3. Proponer un plan
4. Ejecutar la primera tarea (setup técnico, login, primera migración)

### Paso 4 · Trabajo continuo

Seguir el `development-roadmap.md` semana por semana. Cada nueva sesión arrancás con:

> "Continuamos desde donde quedamos. La próxima tarea según el roadmap es [X]. Hacé un plan antes de codear."

## Archivos en este paquete

### `CLAUDE.md` (constitución)

El archivo más importante. Se carga en cada sesión de Claude Code automáticamente. Contiene:
- Quick context del cliente
- Stack técnico cerrado
- Out of scope explícito (lo que NO codear)
- Reglas técnicas duras (always/never)
- Convenciones de código
- Decisiones cerradas

**Bajo 200 líneas a propósito.** Best practice de Claude Code 2026: si supera eso, Claude empieza a ignorar partes.

### `docs/business-context.md`

Contexto detallado del cliente y el negocio. Se carga **on-demand** cuando Claude necesita decisiones de UX, copy o modelado de dominio. NO se carga en cada sesión.

### `docs/database-schema.md`

Schema completo con:
- Todas las tablas de fase 1 (8 tablas)
- RLS policies por tabla
- Triggers automáticos (updated_at, log de stage changes)
- Vistas (lead_with_summary)
- Storage buckets
- Orden de migrations sugerido

### `docs/development-roadmap.md`

Plan operativo semana a semana con:
- Tareas concretas por día
- Hitos de fin de semana
- Skills sugeridas para `.claude/skills/`
- Subagents sugeridos para `.claude/agents/`
- Slash commands sugeridos para `.claude/commands/`

### `docs/setup-checklist.md`

Cuentas externas a crear, en orden de prioridad. Costos mensuales estimados (USD ~45/mes para fase 1).

### `prompts/INITIAL_PROMPT.md`

El prompt para la primera sesión. Diseñado para que Claude lea contexto, confirme entendimiento, proponga plan y arranque ejecutando.

## Mejores prácticas Claude Code 2026 que aplicamos

- **CLAUDE.md ≤ 200 líneas** · más allá de eso Claude empieza a ignorar cosas
- **Skills on-demand en `.claude/skills/`** · para procedimientos repetibles que no inflen el contexto
- **Subagents en `.claude/agents/`** · para investigaciones grandes que ensucian el contexto principal
- **Slash commands en `.claude/commands/`** · para workflows que hacés todo el tiempo
- **Plan first, code second** · `/plan` antes de cada feature no trivial
- **Verificación obligatoria** · screenshot, test passing, lint OK antes de mergear
- **Commits chicos y frecuentes** · review antes de acumular deuda

## Costo operativo aproximado

### Mensual durante construcción (4-5 semanas)
- Vercel Pro: USD 20
- Supabase Pro: USD 25
- Trigger.dev Hobby: USD 0
- Resend Hobby: USD 0
- Sentry Free: USD 0
- WhatsApp Cloud API: USD 0 (dentro de la 24h window)
- **Total operativo:** USD 45/mes

### Anthropic API durante construcción
- Claude Code consumo: USD 50-150/mes
- Gasto JS80, no Mariano

### Mensual post-launch
- Mismo USD 45 + retainer de Mariano (USD 250/mes que paga él)

## Si algo no va bien

**Cuando Claude se pierde en el contexto:**
- `/clear` y reinicio con un prompt más acotado
- Mostrarle el archivo relevante explícitamente
- Ajustar `CLAUDE.md` si la confusión venía de ahí

**Cuando una decisión técnica es compleja:**
- Preguntar a Claude que use plan mode
- Decidir vos, documentar en `docs/decisions.md`, después implementar

**Cuando una sesión queda muy larga:**
- Pasar a una nueva sesión con un resumen de lo que va hecho
- Mantener el contexto principal limpio usando subagents para investigaciones

## Próximos pasos (post fase 1)

Cuando fase 1 esté en producción:

1. **Módulo 2 · IA personal** (3-4 semanas): cotizar y arrancar
2. **Módulo bonificado · Web** (2 semanas): puede ir en paralelo a M2 o después
3. **Sprints on-demand**: según vaya pidiendo Mariano

Pero esa es otra conversación.

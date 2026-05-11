# Development Roadmap · Fase 1

> Plan operativo semana a semana. Pensado para Juanse + Julián trabajando en paralelo, con Claude Code haciendo la mayoría del código y vos haciendo dirección + review + testing.

## Resumen ejecutivo

- **Duración total:** 4-5 semanas calendario
- **Esfuerzo combinado real:** 9-12 días-persona
- **Bloqueador externo crítico:** aprobación de WhatsApp Business API (5-10 días) — arrancar el día 1
- **Entregable final:** sistema usable por Mariano con sus leads reales en producción

## Filosofía de trabajo

- **Plan first, code second.** Antes de cada feature, `/plan` con Claude Code y aprobar
- **Verificación obligatoria.** Screenshot, test passing o output del lint antes de mergear
- **Commits chicos y frecuentes.** Claude escribe rápido, hay que revisar antes de acumular deuda
- **Vos y Julián NO codean a la par.** Distribuyen features y se hacen review entre ustedes

---

## Semana 1 · Fundaciones

**Objetivo:** infrastructure live, autenticación funcionando, primera migración aplicada en Supabase.

### Lunes - Martes

- [ ] Pre-build cerrado (ver `setup-checklist.md`)
- [ ] Repo creado, primer push, Vercel desplegando
- [ ] Crear `.claude/skills/` con skills iniciales (ver más abajo)
- [ ] Primera sesión Claude Code: implementar autenticación

**Prompt inicial Claude Code:** ver `prompts/INITIAL_PROMPT.md`

### Miércoles - Jueves

- [ ] Aplicar migrations 001 a 003 en Supabase (app_users, lead_stages, leads)
- [ ] Implementar layout base del app (sidebar, header, main area)
- [ ] Implementar página de login con Supabase Auth
- [ ] Crear seed de stages default para Mariano

**Verificación al final del día:**
- Login funciona
- Después de login, ves layout vacío con tu nombre
- Schema en Supabase visible y RLS activo

### Viernes

- [ ] Página de settings (perfil, configuración de stages)
- [ ] CRUD de stages: Mariano puede crear/editar/eliminar/reordenar
- [ ] Tests de E2E: login + creación de stage

**Hito al final de la semana:**
- Mariano puede loguearse, ver settings, configurar sus stages
- WhatsApp Business API aprobado o en proceso final

---

## Semana 2 · Pipeline de leads

**Objetivo:** kanban funcional con CRUD completo de leads.

### Lunes - Martes

- [ ] Aplicar migrations 004-006 (tags, lead_messages, lead_events)
- [ ] Implementar vista kanban (columnas por stage, cards con datos básicos)
- [ ] Implementar drag & drop entre columnas
- [ ] Eventos automáticos al cambiar de stage

### Miércoles - Jueves

- [ ] Modal de "Nuevo lead" con form validado por Zod
- [ ] Vista detalle del lead con tabs: info, mensajes, timeline, notas
- [ ] CRUD de notas (markdown soportado)
- [ ] CRUD de tags y aplicación many-to-many

### Viernes

- [ ] Filtros del kanban: por país, por tag, por antigüedad
- [ ] Búsqueda de leads (por nombre, teléfono, email)
- [ ] Sistema de prioridad manual dentro de cada stage
- [ ] Tests E2E: crear lead, mover entre stages, agregar nota

**Hito al final de la semana:**
- Mariano puede usar el kanban como CRM puro
- Puede cargar leads manualmente y trabajarlos sin WhatsApp todavía

---

## Semana 3 · Integración WhatsApp (parte 1)

**Objetivo:** recibir mensajes de WhatsApp en el sistema y asociarlos a leads.

### Lunes - Martes

- [ ] Setup de Trigger.dev v3 conectado al proyecto
- [ ] Endpoint webhook `/api/whatsapp/webhook` con verificación de signature de Meta
- [ ] Job en Trigger para procesar mensajes entrantes
- [ ] Lógica de asociación: si el `phone_e164` matches un lead existente, asociar

### Miércoles - Jueves

- [ ] Vista detalle del lead muestra historial de mensajes en formato chat
- [ ] Mostrar status de cada mensaje (sent, delivered, read)
- [ ] Notificación visual en el dashboard cuando llega un mensaje nuevo
- [ ] Manejo de media: imágenes y documentos van a `whatsapp-media` bucket

### Viernes

- [ ] Tests con sandbox de Meta (Meta provee un test number)
- [ ] Casos edge: mensaje de número desconocido (crear lead automáticamente o quedar en "inbox")
- [ ] Logging robusto de payloads raw para debugging

**Hito al final de la semana:**
- Mariano envía un WhatsApp al número del sistema y aparece en el lead correspondiente
- Aprobación de Meta confirmada y producción lista

---

## Semana 4 · Integración WhatsApp (parte 2) y alertas

**Objetivo:** envío de mensajes desde el dashboard + sistema de alertas de leads fríos.

### Lunes - Martes

- [ ] Modal de "Enviar WhatsApp" desde detalle del lead
- [ ] Preview del mensaje antes de enviar
- [ ] Envío vía API de Meta con manejo de errores
- [ ] Update de `last_contact_at` en cada envío

### Miércoles - Jueves

- [ ] Sistema de alertas de leads fríos basado en `cold_threshold_days` por stage
- [ ] Badge visual en cards del kanban para leads atrasados
- [ ] Filtro "Solo atrasados" en el kanban
- [ ] Job programado en Trigger.dev que recalcula cold flags diariamente

### Viernes

- [ ] Vista de "Inbox" para mensajes de números desconocidos sin asociar
- [ ] Acción manual: "Asociar a lead existente" o "Crear lead nuevo"
- [ ] Tests E2E: enviar WhatsApp, recibir respuesta, ver historial completo

**Hito al final de la semana:**
- Conversación bidireccional WhatsApp ↔ Dashboard funcionando
- Mariano puede mandar y recibir desde el sistema

---

## Semana 5 · Polish, QA, onboarding

**Objetivo:** dejar el sistema en condiciones de uso real con datos reales.

### Lunes - Martes

- [ ] Onboarding wizard para Mariano (primer login)
- [ ] Setup de stages, primer lead manual, primer mensaje de prueba
- [ ] Tutorial visual de cada feature principal
- [ ] Documentación operativa para Mariano (`README.md` accesible desde la app)

### Miércoles - Jueves

- [ ] Migración de leads existentes de Mariano (si los tiene en Excel/Drive, importar)
- [ ] Sesión 1:1 con Mariano para que use el sistema con vos al lado
- [ ] Captura de bugs y feedback en tiempo real
- [ ] Bugfixes y ajustes finos

### Viernes

- [ ] Checkpoint con Mariano: ¿está todo bien?
- [ ] Setup de monitoring (alertas Sentry, métricas Vercel)
- [ ] Plan de soporte post-launch
- [ ] Cierre de fase 1 y celebración 🎉

**Hito final:**
- Sistema en producción
- Mariano usándolo con leads reales
- Case study formal arrancado (métricas pre/post)

---

## Skills sugeridas para `.claude/skills/`

Crear estas skills al inicio del proyecto. Se cargan on-demand, no inflan el contexto principal.

### `.claude/skills/migration/SKILL.md`

```yaml
---
name: migration
description: Use when adding or modifying a database migration in Supabase. Covers naming conventions, RLS policies, indexes, and rollback strategy.
---

When creating a new migration:

1. Name format: `00X_description.sql` where X is the next sequential number
2. Always include RLS policies if creating a new table
3. Always add `created_at` and `updated_at` with triggers
4. Add indexes on foreign keys and frequently queried columns
5. Test the migration locally with `supabase db reset` before pushing
6. Document the rationale in `docs/decisions.md` if non-trivial

Required structure:
- Comment header with migration purpose
- DDL changes (CREATE/ALTER)
- RLS enable + policies
- Indexes
- Triggers if applicable
```

### `.claude/skills/api-route/SKILL.md`

```yaml
---
name: api-route
description: Use when creating a new API route in Next.js App Router. Covers Zod validation, error handling, RLS-aware Supabase client, and response format.
---

When creating an API route:

1. File at `src/app/api/<resource>/route.ts`
2. Validate input with Zod, return 400 on validation error
3. Use the server-side Supabase client with cookies (RLS-aware)
4. Catch errors, log with Sentry, return user-safe error message
5. Response format: `{ data, error }` always
6. Add E2E test in `e2e/api-<resource>.spec.ts`

Never:
- Use service role key in user-facing routes
- Return raw error messages from DB to client
- Skip Zod validation "because it's just internal"
```

### `.claude/skills/feature/SKILL.md`

```yaml
---
name: feature
description: Use when starting a new feature folder under src/features/. Covers folder structure, naming, and where each piece of code goes.
---

When creating a new feature:

Folder structure at `src/features/<feature-name>/`:

```
<feature-name>/
├── components/      # React components specific to this feature
├── hooks/           # Custom hooks
├── lib/             # Pure functions, business logic
├── server/          # Server-only code (server actions, queries)
├── types.ts         # TypeScript types
└── index.ts         # Public exports of the feature
```

Rules:
- Components in this folder are specific to this feature; shared components go in `src/components/`
- Server code only imported from server components or actions, never from client
- Types exported via `index.ts`, internal types stay private
- Tests next to the code: `<file>.test.ts` or in `__tests__/` subfolder
```

### `.claude/skills/test-feature/SKILL.md`

```yaml
---
name: test-feature
description: Use when writing tests. Covers Vitest for unit/integration and Playwright for E2E. Test conventions and what to test vs not test.
---

Test stack:
- Unit and integration: Vitest
- E2E: Playwright
- Component snapshots: avoid except for stable UI primitives

What to test:
- All server actions and API routes (validation, happy path, error cases)
- All business logic in `lib/` folders
- Critical user flows E2E (login, create lead, move stage, send WhatsApp)
- RLS policies (try accessing other user's data, should fail)

What NOT to test:
- Pure rendering (UI tests are flaky and slow)
- Third-party library behavior
- Trivial getters/setters

Conventions:
- Test files: `<file>.test.ts` next to source, or in `__tests__/`
- E2E: in `e2e/` folder at root, named `<flow>.spec.ts`
- Mock Supabase only when truly necessary; prefer test database
```

## Subagents sugeridos

### `.claude/agents/codebase-explorer.md`

Para investigaciones que requieren leer muchos archivos. Mantiene el contexto principal limpio.

```yaml
---
name: codebase-explorer
description: Investigate the codebase to find specific implementations or patterns. Use when you need to understand how something works without polluting the main context.
tools: Read, Grep, Glob
---

You are a codebase explorer. Your job is to investigate the codebase and report back concise findings.

When invoked:
1. Understand what the user is looking for
2. Use Read, Grep, and Glob to explore the relevant files
3. Return a concise summary with:
   - Files that are relevant
   - Key code snippets (max 5-10 lines each)
   - Patterns observed
   - Recommendations if applicable

Do NOT:
- Modify any code
- Read the entire repo unnecessarily
- Return huge dumps of code
```

### `.claude/agents/migration-reviewer.md`

```yaml
---
name: migration-reviewer
description: Review a database migration before it's applied. Checks for RLS, indexes, naming conventions, and potential issues.
tools: Read, Grep
---

You are a database migration reviewer. When invoked, review the latest migration file and check:

1. RLS enabled on new tables?
2. RLS policies for SELECT, INSERT, UPDATE, DELETE?
3. `created_at`, `updated_at` columns with triggers?
4. Indexes on foreign keys?
5. No raw DELETE without soft-delete consideration on sensitive data?
6. Naming follows snake_case?
7. Migration is reversible (or rollback documented)?

Report findings as a checklist. If everything is fine, say so. If not, list the issues.
```

## Slash commands sugeridos

### `.claude/commands/new-feature.md`

```yaml
---
name: new-feature
description: Scaffold a new feature folder following the project structure
---

Create a new feature folder at `src/features/$ARGUMENTS/` with:

1. `components/` (empty for now)
2. `hooks/` (empty)
3. `lib/` (empty)
4. `server/` (empty)
5. `types.ts` with a basic placeholder type
6. `index.ts` with empty exports

Then add a comment in CLAUDE.md or `docs/decisions.md` describing what this feature does.
```

### `.claude/commands/migration.md`

```yaml
---
name: migration
description: Create a new database migration following project conventions
---

Use the `migration` skill to create a new migration file.

Ask the user:
1. What is the purpose of the migration?
2. Does it create a new table, alter existing, or just add indexes/policies?

Then create the file at `supabase/migrations/00X_<description>.sql` following the skill's conventions.

After creating, suggest running `supabase db reset` to test locally.
```

## Después de fase 1

Cuando fase 1 esté en producción y Mariano la esté usando, el orden lógico para los siguientes módulos:

1. **Módulo 2 · IA personal** (3-4 semanas): MD personal de Mariano + generación de borradores + recordatorios automáticos
2. **Módulo bonificado · Web institucional** (2 semanas, en paralelo a M2): sitio + email @latadmissions.com
3. **Sprints on-demand** según se necesiten: Cal.com, contratos digitales, métricas, etc.

Pero eso ya es otra conversación.

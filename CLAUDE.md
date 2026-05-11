# LatAdmissions × JS80 — Project Memory

> Sistema operativo digital para Mariano Turzi (consultoría MBA para latinoamericanos). Dos componentes activos: **Módulo 1** (pipeline de leads + kanban + WhatsApp) y **Web institucional** (bonificada, en paralelo). Equipo: Juanse + Julián como socios.

## Quick context

- **Cliente:** Mariano Turzi · LatAdmissions · PhD SAIS, NYU, Foreign Policy. Trabaja solo, single-user
- **Volumen:** 12 clientes activos, 1–2 nuevos/mes, ~30–50 leads simultáneos
- **Audiencia:** mayormente MEX, PE, CO. Copy en **español neutro o inglés**, nunca rioplatense
- **Equipo JS80:** Juanse + Julián, socios con rol equivalente. Sin PM

## Dos componentes activos

### `src/` — Módulo 1 · Pipeline + Kanban + WhatsApp
CRM para leads con kanban configurable, historial WhatsApp integrado, alertas de fríos. **Sin IA en fase 1.** Next.js + Supabase + Trigger.dev + Meta WhatsApp API.

### `web/` — Web institucional · (bonificada)
Landing page de LatAdmissions. Diseño editorial académico de prestige. Mockup en `docs/web/mockup.html`. Stack: Astro. Tipografía: Cormorant Garamond + DM Sans (NO Fraunces, esa es de JS80).

## Stack (cerrado)

| Componente | Tecnología |
|---|---|
| App (M1) | Next.js 14+ App Router, TypeScript, Vercel |
| Web (bonificada) | Astro, Vercel |
| DB / Auth | Supabase Pro, RLS siempre |
| Jobs async | Trigger.dev v3 |
| WhatsApp | Meta Cloud API directa (sin BSP) |
| Email | Resend |
| Monitoring | Sentry |
| UI | Tailwind + shadcn/ui |

## Reglas técnicas (always / never)

- `strict: true` en TypeScript. No `any` sin comentario explicando por qué
- RLS activo en cada tabla desde la primera migration
- Server Components por default. Client Components solo cuando hace falta
- Migrations en `supabase/migrations/` versionadas. Nunca cambios manuales en prod
- Webhooks de WhatsApp validan signature de Meta antes de procesar
- Logs no incluyen contenido de conversaciones ni datos de leads (solo metadata)
- Commits convencionales: `feat:`, `fix:`, `chore:`, `refactor:`
- PR review cruzado obligatorio. Nada a `main` sin aprobación
- `.env.local` nunca commiteado

## Workflow paralelo

Ver protocolo completo en `docs/workflow-paralelo.md`. Resumen operativo:

- Ramas: `feat/juanse-*` o `feat/julian-*`
- PRs < 300 líneas, una sola cosa por PR
- Reviewer = quien mergea
- `git rebase origin/main` al arrancar cada día
- División: Juanse → infra/auth/WhatsApp/Trigger; Julián → kanban/leads/stages/filtros

## Out of scope fase 1

NO codear hasta que el cliente lo contrate por separado:
IA con MD personal · recordatorios automáticos · LinkedIn auto-content · Cal.com · Stripe integrado · Drive API · contratos digitales · back office

## Decisiones cerradas

| Tema | Decisión |
|---|---|
| Precio M1 | USD 2.500 (plataformas son pass-through) |
| Precio M2 | USD 1.500 |
| Web | Bonificada, sin costo, siempre |
| Retainer | USD 250/mes post-launch |
| WhatsApp | Meta Cloud API directo, sin BSP |
| DB dev | Supabase local por persona (`supabase start`) |
| Web stack | Astro (landing estático, separado de Next.js) |

## Referencias

- `docs/session-handoff.md` — estado actual + qué construir primero
- `docs/business-context.md` — perfil del cliente, negocio, audiencia
- `docs/database-schema.md` — schema completo con RLS y triggers
- `docs/development-roadmap.md` — plan semana a semana
- `docs/workflow-paralelo.md` — protocolo de trabajo en paralelo
- `docs/web/mockup.html` — HTML del diseño de la landing

# Decisions Log · LatAdmissions

> Registrar acá cada decisión técnica no obvia, con contexto y razón. Esto le permite a Claude Code (y a vos en 6 meses) entender por qué las cosas son como son.

## Formato

```
### [YYYY-MM-DD] Título de la decisión
**Contexto:** Por qué surgió la decisión.
**Opciones evaluadas:** Qué alternativas se consideraron.
**Decisión:** Qué se eligió.
**Razón:** Por qué se eligió.
**Consecuencias:** Qué implica hacia adelante.
```

---

## Decisiones iniciales (pre-código)

### [2026-05] Stack general
**Decisión:** Next.js 14 App Router + TypeScript estricto + Supabase Pro + Trigger.dev v3 + Meta Cloud API directa.
**Razón:** Stack cohesivo, type-safe de punta a punta, Trigger.dev resuelve async jobs sin infraestructura adicional, Meta directo evita costos de BSP con el volumen actual (< 100 conversaciones/mes).

### [2026-05] Single-user en fase 1
**Decisión:** El sistema solo soporta un usuario (Mariano). Schema de DB preparado para multi-user (tabla `app_users` con `auth_user_id`), pero sin features de invitación o roles múltiples.
**Razón:** Mariano confirmó que trabaja solo. Agregar multi-user complejiza sin valor inmediato.
**Consecuencias:** En fase 3, agregar multi-user requiere agregar la UI de invitación — el schema lo soporta, el frontend no.

### [2026-05] Stages configurables vs hardcoded
**Decisión:** Los stages del kanban son filas en `lead_stages`, configurables por el usuario.
**Razón:** Mariano puede tener un funnel distinto al default. Hardcodear los 7 estados del programa de clientes sería incorrecto para el pipeline de leads (que tiene sus propios estados).
**Consecuencias:** Hay que hacer el CRUD de stages en Settings antes de poder usar el kanban.

### [2026-05] WhatsApp 24h window, sin templates en fase 1
**Decisión:** Solo usamos la 24-hour customer service window. No enviamos templates de WhatsApp iniciados por el negocio.
**Razón:** Dentro de la window, los mensajes son gratuitos. El volumen actual (< 50 leads activos) hace que la mayoría de conversaciones estén dentro de la window.
**Consecuencias:** Si Mariano quiere iniciar conversaciones con leads fríos después de 24hs, en fase 2 hay que implementar templates aprobados por Meta.

### [2026-05] `phone_e164` como clave de matching WhatsApp
**Decisión:** Guardar todos los teléfonos en formato E.164 (`+5491123456789`) y usarlo para matching de mensajes WhatsApp entrantes.
**Razón:** Meta devuelve el número en formato E.164. Si no estandarizamos, el matching falla.
**Consecuencias:** Al crear un lead, hay que normalizar el teléfono a E.164 (validar con regex, completar prefijo de país si falta).

---

## Decisiones de bootstrap (sesión 2026-05-11)

### [2026-05-11] Next.js 16, no 14
**Contexto:** CLAUDE.md menciona "Next.js 14+ App Router". `create-next-app@latest` instaló 16.2.6 con React 19.2.4.
**Decisión:** Quedarse con Next.js 16.2.6 y React 19.2.4.
**Razón:** Es lo más reciente y estable; el AGENTS.md generado advierte que hay breaking changes vs versiones previas — los docs viven en `node_modules/next/dist/docs/`. Consultarlos antes de escribir Server Actions / middleware / `useOptimistic`.
**Consecuencias:** El CLAUDE.md sigue diciendo "Next.js 14+" pero la versión real es 16.x. Validar APIs contra los docs del paquete.

### [2026-05-11] Tailwind v4 (no v3)
**Decisión:** Aceptar Tailwind v4 que sale por default de `create-next-app`.
**Razón:** Es el default actual, shadcn ya lo soporta (`shadcn init` lo detectó). Forzar v3 era trabajo extra sin valor evidente.
**Consecuencias:** PostCSS config usa `@tailwindcss/postcss`. Si algún componente shadcn necesita ajuste por v4, hacerlo on-demand.

### [2026-05-11] `sonner` en vez de `toast` clásico de shadcn
**Decisión:** Agregar `sonner` como sistema de toasts.
**Razón:** shadcn deprecó `toast` a favor de `sonner` en 2024. `sonner` es lo nuevo recomendado.
**Consecuencias:** Para mostrar toast usar `import { toast } from "sonner"` + render `<Toaster />` en el root layout.

### [2026-05-11] Kanban mockeado en memoria, sin Supabase real
**Contexto:** Cliente quería ver el kanban funcionando antes de gestionar credenciales de Supabase y WhatsApp.
**Decisión:** Construir el kanban end-to-end contra un singleton in-memory en `src/features/kanban/lib/mock-store.ts`. Server Actions mutan ese store + `revalidatePath`.
**Razón:** Tiempo-a-demo bajo, sin bloquear por accounts pendientes. La forma de los datos coincide con `lead_with_summary` para que la migración a Supabase real sea swap de `server/queries.ts`.
**Consecuencias:** El estado se pierde al reiniciar `next dev`. Los stubs de Supabase (`src/lib/supabase/*`) existen pero no se ejercitan. Bloqueador para producción: setear credenciales y reemplazar el store por la query real.

### [2026-05-11] Root del repo = proyecto Next.js (no subcarpeta)
**Decisión:** El proyecto Next.js vive en la raíz del repo. Los `.md` viven en `docs/` y `prompts/`.
**Razón:** Alineado con la asunción del CLAUDE.md original (`src/` directamente en root). Más simple para deploy a Vercel.
**Consecuencias:** Para crear el proyecto hubo que bootstrap en subdir temporal (`create-next-app` rechaza nombres con mayúsculas) y mover archivos. El nombre del package es `latadmissions`.

---

## Pendientes de decisión

- [ ] ¿Usamos Supabase Realtime para actualizaciones del kanban en tiempo real, o polling cada 30s?
- [ ] ¿Cal.com vs Koalendar para booking de calls? (Koalendar en fase 1, Cal.com en módulo on-demand)
- [ ] ¿Cómo manejamos mensajes de WhatsApp con media (fotos, documentos)?
- [ ] ¿Retentamos mensajes de WhatsApp fallidos automáticamente?

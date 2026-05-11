# Prompt inicial · Claude Code · LatAdmissions × JS80

> Pegá este prompt completo en la primera sesión de Claude Code.
> Antes de usarlo: el repo de GitHub tiene que estar creado y este archivo tiene que estar commiteado en él.

---

## El prompt

```
Hola. Vamos a arrancar el desarrollo de LatAdmissions × JS80.

Antes de hacer cualquier cosa, leé estos archivos en este orden exacto:

1. CLAUDE.md — constitución del proyecto
2. docs/session-handoff.md — estado actual del proyecto y qué construir primero
3. docs/database-schema.md — schema de DB completo con RLS

Cuando los hayas leído, decime:
- Qué entendiste del scope de cada componente (Módulo 1 y Web)
- Qué NO entra en fase 1
- Qué bloqueador externo hay que arrancar el día 1
- Qué vas a hacer en esta sesión

Después de tu resumen, hacemos el Setup inicial. Ejecutá en este orden, esperando mi confirmación entre cada bloque:

─── BLOQUE A · Estructura de proyecto ───────────────────────

1. Verificar que el proyecto Next.js base esté bien configurado:
   - TypeScript strict mode activado
   - Tailwind configurado
   - App Router con src/ directory
   - Alias @/* configurado

2. Instalar dependencias core:
   - @supabase/supabase-js @supabase/ssr
   - react-hook-form zod @hookform/resolvers
   - @trigger.dev/sdk
   - shadcn/ui (init + componentes: button, card, dialog, input, label, select, textarea, toast, badge, dropdown-menu)

3. Crear la estructura de carpetas:
   src/features/
   src/lib/supabase/
   src/lib/utils/
   src/components/ui/ (shadcn ya lo crea)
   src/components/layout/
   supabase/migrations/
   trigger/jobs/
   web/ (carpeta vacía para el proyecto Astro)

─── BLOQUE B · Configuraciones de Claude Code ───────────────

4. Crear las skills en .claude/skills/:

   .claude/skills/migration/SKILL.md
   (contenido en docs/session-handoff.md, sección "Skills a crear")

   .claude/skills/api-route/SKILL.md
   (ídem)

   .claude/skills/feature/SKILL.md
   (ídem)

   .claude/skills/whatsapp/SKILL.md
   (ídem)

5. Crear agente en .claude/agents/codebase-explorer.md:
   ---
   name: codebase-explorer
   description: Investiga el codebase para encontrar implementaciones o patrones. Úsalo cuando necesitás entender cómo funciona algo sin saturar el contexto principal.
   tools: Read, Grep, Glob
   ---
   
   Sos un explorador de codebase. Tu trabajo es investigar y reportar hallazgos concisos.
   
   Cuando te invocan:
   1. Entendé qué busca el usuario
   2. Usá Read, Grep y Glob para explorar
   3. Devolvé: archivos relevantes, snippets clave (max 10 líneas cada uno), patrones observados
   
   NO: modificar código, leer el repo entero, devolver dumps de código

─── BLOQUE C · GitHub configs ────────────────────────────────

6. Crear .github/PULL_REQUEST_TEMPLATE.md
   (contenido en docs/session-handoff.md, sección "PR Template")

7. Crear .github/workflows/ci.yml
   (contenido en docs/session-handoff.md, sección "ci.yml")

─── BLOQUE D · Supabase + Auth ───────────────────────────────

8. Configurar clientes de Supabase:
   - src/lib/supabase/client.ts — client-side con createBrowserClient
   - src/lib/supabase/server.ts — server-side con createServerClient + cookies
   - src/lib/supabase/middleware.ts — helper para middleware

9. Crear src/middleware.ts que:
   - Verifica sesión en cada request
   - Redirige a /login si no hay sesión (excepto la ruta /login misma)
   - Refresca el token si está próximo a vencer

10. Primera migration: supabase/migrations/001_app_users.sql
    (schema en docs/database-schema.md, tabla app_users)
    Incluir: tabla, RLS enable, policies SELECT/UPDATE, trigger de updated_at

11. Página de login en src/app/(auth)/login/page.tsx:
    - Email magic link con Supabase Auth
    - Diseño simple, con el logo de LatAdmissions en texto
    - Mensaje: "Ingresá con tu email para acceder al dashboard"
    - Manejo de error si el link expiró

12. Callback route en src/app/auth/callback/route.ts:
    - Intercambia el code por sesión
    - Redirige a /dashboard

13. Layout base en src/app/(dashboard)/layout.tsx:
    - Sidebar izquierdo con navegación (Pipeline, Clientes, Métricas, Settings)
    - Header superior con nombre del usuario
    - Main content area
    - Sin datos reales todavía — solo estructura visual

─── BLOQUE E · Verificación y commit ────────────────────────

14. Verificar que:
    - `npm run type-check` pasa sin errores
    - `npm run build` pasa
    - El login funciona en localhost:3000
    - Después de loguearse, aparece el layout base

15. Commit con mensaje: "feat: setup inicial + auth + layout base"
    Push a main.

─── BLOQUE F · Web institucional (sesión separada o fork) ────

Si hay tiempo y el bloque E está cerrado, crear el proyecto Astro:

cd web/
npm create astro@latest . -- --template minimal --typescript strict --no-git

Implementar la landing page desde docs/web/mockup.html como referencia.
El mockup tiene todo: HTML, CSS, JS. Traducirlo a componentes Astro.

Tipografías: Cormorant Garamond + DM Sans (Google Fonts)
No usar ningún font de la lista de Astro — solo estas dos.

─────────────────────────────────────────────────────────────

Reglas para esta sesión:
- Antes de cada bloque, mostrá el plan y esperá mi OK
- Si necesitás decidir algo no documentado, preguntá antes de asumir
- Commits pequeños y frecuentes
- Al final de cada bloque, mostrá qué funciona y cómo verificarlo
- Si algo falla, pegá el error textual — no lo describas
```

---

## Para sesiones siguientes

Una vez que el setup inicial está listo, las sesiones siguientes arrancan con:

```
Continuamos desde donde quedamos.

Estado: [describí brevemente qué está hecho]

La próxima tarea según docs/development-roadmap.md es: [la tarea]

Antes de codear, hacé un plan y esperá mi OK.
```

---

## Para la sesión de la web (separada)

Si hacen la web en una sesión separada o en paralelo:

```
Hola. En este proyecto hay dos componentes. Vamos a trabajar en la web institucional.

Leé:
1. CLAUDE.md — constitución del proyecto
2. docs/session-handoff.md — estado actual, sección "Sprint Web"

El diseño de referencia está en docs/web/mockup.html. Es un HTML completo con el diseño final.

Tu tarea: implementar esa landing page como proyecto Astro en web/.

Las reglas de la implementación:
- Usar Cormorant Garamond + DM Sans (Google Fonts, no Astro fonts)
- Paleta exacta: #0C1520 hero, #FAF8F4 body, #C49B3C acento
- Traducir las secciones del mockup a componentes Astro, una por una
- Mobile-first y responsive
- Preservar las animaciones del mockup (scroll reveal con IntersectionObserver)
- No inventar secciones nuevas — solo las que están en el mockup

Antes de arrancar, decime qué entendiste que hay que hacer.
```

---

## Tips operativos

**Cuando Claude Code se pierde:**
- `/clear` y reiniciá con un prompt más acotado
- Mostrale el archivo relevante: "mirá `src/lib/supabase/server.ts`, esa es la convención"
- Si la confusión viene del CLAUDE.md, ajustalo

**Cuando hay un error:**
- Pegá el error textual completo, no lo describas
- Si es un error de TypeScript, incluí también el archivo que lo causa

**Cuando una decisión no está documentada:**
- Claude Code va a preguntar antes de asumir (está en el prompt)
- Si tomás una decisión, documentala en `docs/decisions.md` inmediatamente

**Cuando querés que investigue algo sin llenar el contexto:**
- "Usá el subagente codebase-explorer para investigar cómo [X] está implementado"
- El subagente lee muchos archivos y te devuelve un resumen

**Cuando el PR está listo:**
- Corrés `npm run type-check && npm run lint && npm run build` localmente
- Si pasan, abrís el PR con el template
- El reviewer lo mergea (no el autor)

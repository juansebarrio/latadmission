# Setup Checklist · Pre-build

> Todo lo que hay que hacer **antes** de la primera línea de código. Idealmente cerrarlo en 3-4 días para que cuando arranque Claude Code, no haya bloqueos por cuentas no creadas.

## Día 1 · Bloqueadores externos primero

### ⚠️ CRÍTICO: WhatsApp Business API (arrancar el día 1)

Esto puede tardar **5-10 días** en aprobarse. Si no se arranca el día 1, bloquea todo el módulo de WhatsApp.

- [ ] Crear cuenta en [Meta Business Manager](https://business.facebook.com/) a nombre de Mariano (o LatAdmissions LLC si la tiene)
- [ ] Verificar el negocio (puede pedir documentación tipo factura de servicios o contrato)
- [ ] Agregar app de WhatsApp Business
- [ ] Asociar el número de teléfono que va a usar Mariano (NO puede ser el mismo que tenga registrado en WhatsApp personal — necesita un número nuevo o uno limpio)
- [ ] Solicitar verificación del display name "LatAdmissions"
- [ ] Documentar el `phone_number_id`, `business_account_id` y `system_user_token` en password manager compartido

**Decisión:** ¿Qué número va a usar Mariano? Si va a usar uno nuevo, comprarlo ya (puede ser un Twilio number, un número virtual de Argentina, México o lo que prefiera).

### Sesión de discovery con Mariano (90 minutos)

- [ ] Mapear el funnel de ventas real (qué stages tiene en la cabeza)
- [ ] Tiempos típicos en cada stage (afecta detector de leads fríos)
- [ ] Validar el flujo de captación que asumimos (LinkedIn → mensaje → WhatsApp)
- [ ] Confirmar el detalle de los 3 tracks (Essential, Standard, Comprehensive)
- [ ] Ver muestra de mensajes reales que él manda (input para futuro módulo 2)
- [ ] Confirmar el número que va a usar para WhatsApp Business

## Día 2 · Cuentas técnicas y repos

### GitHub

- [ ] Crear org JS80 si no existe
- [ ] Crear repo privado `latadmissions` (NO público — datos del cliente)
- [ ] Configurar branch protection en `main` (PR + 1 review + checks pasen)
- [ ] Agregar a Mariano como collaborator con read-only (transparencia)
- [ ] Setup de `.gitignore` con `.env.local`, `node_modules`, `.next`, etc.

### Vercel

- [ ] Crear proyecto Vercel conectado al repo `latadmissions`
- [ ] Plan: Pro (USD 20/mes para tener serverless functions sin limit)
- [ ] Configurar dominios: `app.latadmissions.com` (preview) y `dashboard.latadmissions.com` (prod)
- [ ] Variables de entorno por ambiente (development, preview, production)

### Supabase

- [ ] Crear proyecto Supabase Pro (USD 25/mes)
- [ ] Region: `us-east-1` (latencia OK desde LATAM, mejor opción para audiencia mixta)
- [ ] Activar RLS en todas las tablas que se vayan creando
- [ ] Backup automático activado
- [ ] Documentar `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` en password manager
- [ ] Setup de Supabase CLI local: `npm install -g supabase`

### Trigger.dev v3

- [ ] Crear cuenta Trigger.dev y proyecto `latadmissions`
- [ ] Plan: Hobby (gratis, alcanza para fase 1) o Pro si volumen lo justifica después
- [ ] Conectar al repo de GitHub
- [ ] Documentar `TRIGGER_API_KEY` y `TRIGGER_PROJECT_ID`

### Resend

- [ ] Crear cuenta y agregar dominio `latadmissions.com` (o el que esté)
- [ ] Verificar SPF, DKIM, DMARC
- [ ] Crear API key específica del proyecto
- [ ] Documentar `RESEND_API_KEY`

### Sentry

- [ ] Crear proyecto Sentry (Free tier alcanza para fase 1)
- [ ] Conectar al repo de GitHub
- [ ] Documentar `SENTRY_DSN` y `SENTRY_AUTH_TOKEN`

## Día 3 · Diseño y modelo de datos

### Figma

- [ ] Crear archivo `LatAdmissions Dashboard` en Figma del workspace JS80
- [ ] Wireframes de baja fidelidad (NO diseño visual completo aún) de:
  - [ ] Login screen
  - [ ] Dashboard kanban (la pantalla principal — ya tenemos referencia HTML)
  - [ ] Detalle de un lead (vista expandida con historial)
  - [ ] Modal de "Nuevo lead"
  - [ ] Modal de envío WhatsApp
  - [ ] Settings (config de stages, perfil)
- [ ] Compartir read-only con Mariano para validación temprana

### Modelo de datos

- [ ] Validar el schema de `docs/database-schema.md` con Julián
- [ ] Definir RLS policies por tabla
- [ ] Confirmar nombres de stages default (los confirma Mariano en discovery)

## Día 4 · Setup técnico inicial

### Crear el proyecto Next.js base

```bash
npx create-next-app@latest latadmissions --typescript --tailwind --app --src-dir --import-alias "@/*"
cd latadmissions
git init && git add . && git commit -m "chore: initial commit"
git remote add origin git@github.com:js80/latadmissions.git
git push -u origin main
```

### Instalar dependencies core

```bash
# Supabase
npm install @supabase/supabase-js @supabase/ssr

# Forms y validación
npm install react-hook-form zod @hookform/resolvers

# UI
npx shadcn@latest init
npx shadcn@latest add button card dialog dropdown-menu input label select textarea toast

# Trigger.dev
npm install @trigger.dev/sdk

# Sentry
npx @sentry/wizard@latest -i nextjs

# Dev tools
npm install -D @types/node prettier eslint-config-prettier
```

### Estructura inicial del repo

Claude Code va a crear esto cuando arranque, pero vale tenerlo claro:

```
latadmissions/
├── CLAUDE.md
├── README.md
├── .claude/
│   ├── skills/
│   ├── agents/
│   └── settings.json
├── .env.local.example   ← NO commitear .env.local
├── docs/
│   ├── business-context.md
│   ├── database-schema.md
│   ├── decisions.md
│   ├── development-roadmap.md
│   └── setup-checklist.md (este archivo)
├── prompts/
│   └── INITIAL_PROMPT.md
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── lib/
│   └── types/
├── supabase/
│   ├── migrations/
│   └── seed.sql
└── trigger/
    └── jobs/
```

### Variables de entorno

Crear `.env.local.example` con:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# WhatsApp Business API
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_BUSINESS_ACCOUNT_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_VERIFY_TOKEN=          # token random elegido por nosotros
WHATSAPP_APP_SECRET=             # para validar signatures

# Trigger.dev
TRIGGER_API_KEY=
TRIGGER_PROJECT_ID=

# Resend
RESEND_API_KEY=

# Sentry
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_AUTH_TOKEN=
SENTRY_ORG=
SENTRY_PROJECT=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Antes de dar luz verde a Claude Code

Lista final de verificación:

- [ ] WhatsApp Business API en proceso de aprobación (puede no estar listo aún, pero arrancado)
- [ ] Repo de GitHub creado y vacío en `main`
- [ ] Vercel project conectado
- [ ] Supabase project creado
- [ ] Wireframes de pantallas validados con Julián
- [ ] CLAUDE.md, business-context.md, database-schema.md y development-roadmap.md commiteados al repo
- [ ] `.env.local.example` con todos los placeholders
- [ ] Reunión de kickoff entre vos, Julián y Mariano para validar discovery

## Costo total operativo mensual estimado (fase 1)

| Servicio | Plan | Costo USD/mes |
|---|---|---|
| Vercel Pro | 1 miembro | 20 |
| Supabase Pro | 1 proyecto | 25 |
| Trigger.dev | Hobby | 0 |
| Resend | Hobby | 0 (3.000 emails/mes incluidos) |
| Sentry | Free | 0 |
| WhatsApp Cloud API | 1.000 conversaciones/mes free | 0 (libre dentro de la 24h window) |
| **Total** | | **~45** |

Más USD 50-150/mes durante construcción si Claude Code usa la API de Anthropic (gasto JS80, no Mariano).

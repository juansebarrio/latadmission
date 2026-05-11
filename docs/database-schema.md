# Database Schema · Fase 1

> Schema completo para fase 1 (Pipeline + Kanban + WhatsApp). Single-user pero preparado para multi-user en el futuro. Todo con RLS desde la primera tabla.

## Filosofía

- **UUIDs siempre** como primary key (`gen_random_uuid()`)
- **Timestamps en cada tabla** (`created_at`, `updated_at`) con triggers automáticos
- **Soft deletes** en tablas críticas (`deleted_at` nullable, no DELETE físico)
- **RLS por defecto restrictivo.** Todo deny except explicit allow
- **Índices en foreign keys** y campos de búsqueda frecuente
- **JSONB para datos semi-estructurados** que pueden cambiar (settings, metadata)

## Tablas

### `app_users`

Usuarios del sistema. En fase 1 solo Mariano, pero schema preparado para multi-user.

```sql
create table app_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'admin' check (role in ('admin', 'editor', 'viewer')),
  settings jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_app_users_auth_user_id on app_users(auth_user_id);
```

**RLS:**
- SELECT: el usuario puede ver su propio row
- UPDATE: el usuario puede actualizar su propio row
- INSERT/DELETE: solo via Supabase service role (admin operations)

### `lead_stages`

Stages del kanban. Configurables por usuario para que Mariano defina su propio funnel.

```sql
create table lead_stages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  name text not null,
  position integer not null,
  color text,                                  -- hex color para la columna
  is_terminal boolean not null default false,  -- si es estado final (cliente firmado o muerto)
  is_cold_eligible boolean not null default true,  -- si aplica detección de frío
  cold_threshold_days integer,                 -- después de cuántos días sin actividad se marca frío
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique(user_id, position)
);

create index idx_lead_stages_user_id on lead_stages(user_id);
```

**Stages default que se crean al onboarding** (Mariano puede editarlos):
1. Contactado (LinkedIn enviado)
2. Conectado (aceptó request)
3. Conversando
4. Call agendada
5. Call hecha
6. Propuesta enviada
7. Cliente firmado (terminal, no cold)
8. Frío (terminal, no cold)

**RLS:** SELECT/UPDATE/INSERT/DELETE solo donde `user_id = auth.uid()`.

### `leads`

El corazón del pipeline.

```sql
create table leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  stage_id uuid not null references lead_stages(id),

  -- Datos del lead
  full_name text not null,
  email text,
  phone_e164 text,                              -- formato E.164 para WhatsApp (+5491123456789)
  country_iso text,                             -- 'MX', 'PE', 'CO', 'AR', etc.
  preferred_language text default 'es',         -- 'es', 'en'

  -- Contexto
  source text,                                  -- 'linkedin', 'referral', 'web', 'manual'
  source_metadata jsonb default '{}',           -- ej: {linkedin_url, referrer_id}
  target_schools text[],                        -- escuelas a las que apunta
  target_track text,                            -- 'essential', 'standard', 'comprehensive'

  -- Notas y observaciones
  notes text,
  internal_priority integer default 0,          -- para orden manual del kanban

  -- Tracking de actividad
  last_contact_at timestamptz,
  stage_changed_at timestamptz not null default now(),

  -- Soft delete
  archived_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_leads_user_id on leads(user_id);
create index idx_leads_stage_id on leads(stage_id);
create index idx_leads_phone_e164 on leads(phone_e164) where phone_e164 is not null;
create index idx_leads_archived_at on leads(archived_at);
create index idx_leads_last_contact_at on leads(last_contact_at);
```

**RLS:** todo CRUD solo donde `user_id = auth.uid()`.

### `lead_tags`

Sistema de etiquetado many-to-many.

```sql
create table tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  name text not null,
  color text,
  created_at timestamptz not null default now(),

  unique(user_id, name)
);

create table lead_tags (
  lead_id uuid not null references leads(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  created_at timestamptz not null default now(),

  primary key (lead_id, tag_id)
);

create index idx_lead_tags_tag_id on lead_tags(tag_id);
```

**RLS:** mismo principio — solo del owner.

### `lead_messages`

Historial completo de WhatsApp asociado a cada lead.

```sql
create table lead_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  lead_id uuid not null references leads(id) on delete cascade,

  -- WhatsApp metadata
  direction text not null check (direction in ('inbound', 'outbound')),
  whatsapp_message_id text unique,              -- ID que devuelve Meta
  whatsapp_from text,                           -- número que envía
  whatsapp_to text,                             -- número que recibe
  whatsapp_status text,                         -- 'sent', 'delivered', 'read', 'failed'

  -- Contenido
  message_type text not null default 'text',    -- 'text', 'image', 'document', 'audio'
  body text,                                    -- texto del mensaje
  media_url text,                               -- URL en Supabase Storage si es media
  media_mime_type text,

  -- Timing
  sent_at timestamptz not null,
  delivered_at timestamptz,
  read_at timestamptz,

  -- Metadata raw de Meta para debugging
  raw_payload jsonb,

  created_at timestamptz not null default now()
);

create index idx_lead_messages_lead_id on lead_messages(lead_id);
create index idx_lead_messages_user_id on lead_messages(user_id);
create index idx_lead_messages_whatsapp_id on lead_messages(whatsapp_message_id);
create index idx_lead_messages_sent_at on lead_messages(sent_at desc);
```

**RLS:** solo del owner.

**Importante:** este es el endpoint para detección automática de leads fríos. Al recibir un mensaje, hay que actualizar `leads.last_contact_at`.

### `lead_events`

Timeline de eventos del lead. Sirve para auditoría y para mostrar historial en la vista detalle.

```sql
create table lead_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  lead_id uuid not null references leads(id) on delete cascade,

  event_type text not null,                     -- 'created', 'stage_changed', 'note_added', 'tag_added', 'message_sent', 'message_received', 'archived'
  event_data jsonb not null default '{}',       -- detalle según el tipo (ej: {from_stage, to_stage})
  actor_user_id uuid references app_users(id),  -- quién disparó el evento (NULL si es sistema)

  created_at timestamptz not null default now()
);

create index idx_lead_events_lead_id on lead_events(lead_id);
create index idx_lead_events_user_id on lead_events(user_id);
create index idx_lead_events_created_at on lead_events(created_at desc);
```

**RLS:** solo del owner.

## Views

### `lead_with_summary`

Vista que combina datos del lead con su última actividad para optimizar el kanban.

```sql
create view lead_with_summary as
select
  l.*,
  ls.name as stage_name,
  ls.color as stage_color,
  ls.is_terminal as stage_is_terminal,

  -- Última actividad
  (select max(sent_at) from lead_messages where lead_id = l.id) as last_message_at,
  (select count(*) from lead_messages where lead_id = l.id) as message_count,

  -- Días en stage actual
  extract(day from now() - l.stage_changed_at)::int as days_in_stage,

  -- Cold flag (si supera threshold del stage)
  case
    when ls.is_cold_eligible
      and ls.cold_threshold_days is not null
      and l.last_contact_at < now() - (ls.cold_threshold_days || ' days')::interval
    then true
    else false
  end as is_cold

from leads l
join lead_stages ls on ls.id = l.stage_id
where l.archived_at is null;
```

## Triggers automáticos

### Updated_at en cada UPDATE

```sql
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_app_users before update on app_users
  for each row execute function set_updated_at();

-- repetir para todas las tablas que tengan updated_at
```

### Lead event automático en cambio de stage

```sql
create or replace function log_stage_change()
returns trigger as $$
begin
  if new.stage_id is distinct from old.stage_id then
    new.stage_changed_at = now();
    insert into lead_events (user_id, lead_id, event_type, event_data, actor_user_id)
    values (
      new.user_id,
      new.id,
      'stage_changed',
      jsonb_build_object('from_stage_id', old.stage_id, 'to_stage_id', new.stage_id),
      auth.uid()
    );
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger leads_stage_change before update on leads
  for each row execute function log_stage_change();
```

## Storage buckets

Solo uno en fase 1, para media de WhatsApp:

```sql
insert into storage.buckets (id, name, public)
values ('whatsapp-media', 'whatsapp-media', false);

-- Policy: solo el owner del lead puede ver el media
create policy "Owner can read whatsapp media" on storage.objects
for select using (
  bucket_id = 'whatsapp-media'
  and auth.uid() in (
    select auth_user_id from app_users
    where id in (
      select user_id from lead_messages
      where media_url like '%' || storage.objects.name || '%'
    )
  )
);
```

## RLS policies (resumen)

Para todas las tablas con `user_id`:

```sql
-- SELECT
create policy "Users see own data" on <table>
for select using (
  user_id in (select id from app_users where auth_user_id = auth.uid())
);

-- INSERT
create policy "Users insert own data" on <table>
for insert with check (
  user_id in (select id from app_users where auth_user_id = auth.uid())
);

-- UPDATE
create policy "Users update own data" on <table>
for update using (
  user_id in (select id from app_users where auth_user_id = auth.uid())
);

-- DELETE (solo donde aplique)
create policy "Users delete own data" on <table>
for delete using (
  user_id in (select id from app_users where auth_user_id = auth.uid())
);
```

## Migrations roadmap

Orden sugerido de migrations en `supabase/migrations/`:

1. `001_app_users.sql` — tabla de usuarios y RLS
2. `002_lead_stages.sql` — stages + seed de defaults
3. `003_leads.sql` — tabla de leads con RLS
4. `004_tags_and_lead_tags.sql` — sistema de tagging
5. `005_lead_messages.sql` — historial WhatsApp
6. `006_lead_events.sql` — timeline de eventos
7. `007_views_and_triggers.sql` — vistas y triggers
8. `008_storage_buckets.sql` — bucket de media
9. `009_indexes.sql` — índices adicionales si performance lo requiere

## Decisiones de diseño que vale documentar

- **Por qué `phone_e164` y no `phone`:** estandariza el formato para asociar mensajes WhatsApp por número. Si entra un mensaje de `+5491123456789`, busca leads con ese exact match.
- **Por qué `lead_events` separado:** permite auditoría y timeline visual en el detalle del lead, sin acoplar el modelo de leads.
- **Por qué `tags` separado de `lead_tags`:** permite reutilizar tags entre leads sin duplicación. El usuario crea una vez "VIP", la usa muchas veces.
- **Por qué `is_terminal` en stages:** evita aplicar lógica de "frío" a clientes ya cerrados o ya descartados.
- **Por qué `archived_at` y no DELETE:** datos del cliente son sensibles. Mejor archivar y mantener historial que perder data.

-- Migration 001 · app_users
-- Tabla de usuarios del sistema. Single-user en fase 1 (solo Mariano)
-- pero schema preparado para multi-user.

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

-- RLS
alter table app_users enable row level security;

create policy "Users see own row"
  on app_users for select
  using (auth_user_id = auth.uid());

create policy "Users update own row"
  on app_users for update
  using (auth_user_id = auth.uid());

-- INSERT/DELETE quedan sin policy: solo accesibles vía service role.

-- Trigger updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_app_users
  before update on app_users
  for each row execute function set_updated_at();

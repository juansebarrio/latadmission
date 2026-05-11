---
name: migration
description: Use when creating or modifying a Supabase database migration. Covers naming conventions, table structure, RLS policies, indexes, triggers, and how to test locally.
---

# Migration Skill · LatAdmissions

## Naming convention

Files live in `supabase/migrations/`. Format: `00X_snake_case_description.sql`

Current sequence: check `supabase/migrations/` for the last number and increment.

Examples:
- `001_app_users.sql`
- `002_lead_stages.sql`
- `003_leads.sql`

## Required structure for every new table

```sql
-- Migration: 00X_table_name.sql
-- Purpose: [one sentence describing what this adds]

-- 1. Create table
create table table_name (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  -- ... fields ...
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Enable RLS
alter table table_name enable row level security;

-- 3. RLS Policies
create policy "Users select own" on table_name
  for select using (
    user_id in (select id from app_users where auth_user_id = auth.uid())
  );

create policy "Users insert own" on table_name
  for insert with check (
    user_id in (select id from app_users where auth_user_id = auth.uid())
  );

create policy "Users update own" on table_name
  for update using (
    user_id in (select id from app_users where auth_user_id = auth.uid())
  );

-- 4. Indexes (always on foreign keys and frequently queried fields)
create index idx_table_name_user_id on table_name(user_id);

-- 5. updated_at trigger
create trigger set_updated_at_table_name
  before update on table_name
  for each row execute function set_updated_at();
```

## Checklist before committing a migration

- [ ] RLS enabled (`alter table ... enable row level security`)
- [ ] Policies for SELECT, INSERT, UPDATE (DELETE only if needed)
- [ ] Index on `user_id` foreign key
- [ ] Indexes on other FK columns
- [ ] `updated_at` trigger if table has that column
- [ ] Tested locally with `supabase db reset`
- [ ] No hardcoded data that belongs in seed instead

## Testing locally

```bash
# Apply all migrations from scratch
supabase db reset

# Check migration status
supabase migration list

# After reset, re-run seed
supabase db reset --seed-file supabase/seed.sql
```

## Gotchas

- **Never** alter a column type directly in production — write a migration that creates a new column, copies data, drops old
- **Never** two people create migrations with the same number — coordinate numbering via standup
- If a migration fails halfway, `supabase db reset` is your friend locally; in production, contact the team
- `auth.uid()` in RLS policies refers to the Supabase Auth user ID, not the `app_users.id` — use the subquery pattern shown above

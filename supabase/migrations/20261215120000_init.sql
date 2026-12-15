-- StudShelve initial schema (docs/PRODUCT.md → "Модель данных").
-- Every row belongs to the signed-in (anonymous) user; RLS on every table.

-- ── tasks ────────────────────────────────────────────────
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subject text not null,
  title text not null,
  kind text not null default 'other'
    check (kind in ('essay','lab','colloquium','credit','exam','coursework','test','presentation','other')),
  due_date date,
  done boolean not null default false,
  done_at timestamptz,
  source_text text,
  created_at timestamptz not null default now()
);

create index if not exists tasks_user_due_idx on public.tasks (user_id, due_date);

alter table public.tasks enable row level security;

drop policy if exists "own tasks" on public.tasks;
create policy "own tasks" on public.tasks for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ── events (test metrics) ────────────────────────────────
create table if not exists public.events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null check (type in ('parse','save','edit_date','done','install','plus_click')),
  meta jsonb,
  created_at timestamptz not null default now()
);

create index if not exists events_user_idx on public.events (user_id, created_at);

alter table public.events enable row level security;

drop policy if exists "insert own events" on public.events;
create policy "insert own events" on public.events for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "read own events" on public.events;
create policy "read own events" on public.events for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Not in PRODUCT.md: needed by "Delete all my data" (stage 7).
drop policy if exists "delete own events" on public.events;
create policy "delete own events" on public.events for delete
  to authenticated
  using ((select auth.uid()) = user_id);

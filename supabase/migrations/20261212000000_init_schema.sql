-- LearnCraft initial schema: courses, study subjects, projects, admin access.
-- Everyone can read the content tables; only users listed in public.admins can write.

-- ---------------------------------------------------------------------------
-- Admins and the is_admin() check
-- ---------------------------------------------------------------------------

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- No policies and no grants: admins is only read through is_admin() below,
-- and rows are added from the dashboard (SQL Editor / Table Editor).

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Keeps updated_at current on every update.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Courses (Admin > Courses tab, public Courses page)
-- ---------------------------------------------------------------------------

create table public.courses (
  id          bigint generated always as identity primary key,
  sort_order  integer not null default 0,          -- shown as 01, 02, ...
  title       text    not null,
  topic       text    not null,
  status      text    not null default 'draft'
              check (status in ('live', 'coming_soon', 'draft')),
  description text,
  weeks       integer check (weeks    >= 0),
  lectures    integer check (lectures >= 0),
  labs        integer check (labs     >= 0),
  projects    integer check (projects >= 0),
  site_url    text,                                 -- each course is its own external site
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Study subjects (Admin > Study tab, public Study page)
-- ---------------------------------------------------------------------------

create table public.study_subjects (
  id          bigint generated always as identity primary key,
  year        smallint not null check (year between 2000 and 2100),
  semester    smallint not null check (semester in (1, 2)),
  unit_code   text     not null,                    -- e.g. CAB222
  name        text     not null,
  area        text     not null,                    -- e.g. 'Data & ML'
  main_work   text,                                 -- one line on what was built or analysed
  project_url text,
  score       numeric(5, 2) check (score between 0 and 100),  -- out of 100; null while in progress
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Projects (Admin > Projects tab, public Projects page)
-- ---------------------------------------------------------------------------

create table public.projects (
  id          bigint generated always as identity primary key,
  sort_order  integer not null default 0,
  title       text not null,
  tag         text,                                 -- e.g. 'Python · ML'
  description text,
  github_url  text,
  demo_url    text,                                 -- YouTube link
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Shared setup for the three content tables: trigger, grants, RLS policies
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array['courses', 'study_subjects', 'projects'] loop
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);

    -- "Grant API access to new tables automatically" is off, so grant explicitly.
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);

    execute format('alter table public.%I enable row level security', t);

    execute format(
      'create policy "Anyone can read" on public.%I
         for select to anon, authenticated using (true)', t);
    execute format(
      'create policy "Admins can insert" on public.%I
         for insert to authenticated with check ((select public.is_admin()))', t);
    execute format(
      'create policy "Admins can update" on public.%I
         for update to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format(
      'create policy "Admins can delete" on public.%I
         for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end
$$;

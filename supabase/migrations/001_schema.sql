-- FMFactory schema
-- Projects -> Products -> (Artwork files + Mockups -> Pins)

create extension if not exists "pgcrypto";

-- Profiles extend auth.users; role distinguishes internal team vs invited factories
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'designer' check (role in ('designer', 'factory', 'admin')),
  company text,
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client text,
  description text,
  status text not null default 'draft' check (status in ('draft', 'in_review', 'handed_off', 'complete')),
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_created_by_idx on public.projects(created_by);

-- Per-project membership (factories are invited as 'viewer')
create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner', 'editor', 'viewer')),
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create index project_members_user_idx on public.project_members(user_id);

-- Pending invites for factory users who don't have an account yet
create table public.project_invites (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  email text not null,
  role text not null default 'viewer' check (role in ('owner', 'editor', 'viewer')),
  token text not null unique,
  invited_by uuid not null references public.profiles(id) on delete cascade,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index project_invites_email_idx on public.project_invites(lower(email));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  product_type text,
  sku text,
  description text,
  specs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_project_idx on public.products(project_id);

-- Source artwork files (AI, PSD, PDF, PNG, etc.)
create table public.artwork_files (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  filename text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint,
  preview_path text,
  notes text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index artwork_files_product_idx on public.artwork_files(product_id);

-- Mockup images (e.g., front view, back view) per product
create table public.mockups (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  storage_path text not null,
  width int,
  height int,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index mockups_product_idx on public.mockups(product_id);

-- Pins drop on mockups; each can link to an artwork file and carry placement specs
create table public.mockup_pins (
  id uuid primary key default gen_random_uuid(),
  mockup_id uuid not null references public.mockups(id) on delete cascade,
  artwork_file_id uuid references public.artwork_files(id) on delete set null,
  x numeric not null check (x >= 0 and x <= 1),
  y numeric not null check (y >= 0 and y <= 1),
  label text,
  notes text,
  width_mm numeric,
  height_mm numeric,
  print_method text,
  pantone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index mockup_pins_mockup_idx on public.mockup_pins(mockup_id);

-- Create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at maintenance
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger projects_set_updated before update on public.projects
  for each row execute function public.set_updated_at();
create trigger products_set_updated before update on public.products
  for each row execute function public.set_updated_at();
create trigger pins_set_updated before update on public.mockup_pins
  for each row execute function public.set_updated_at();

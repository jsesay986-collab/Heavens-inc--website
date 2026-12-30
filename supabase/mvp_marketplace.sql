-- MVP marketplace draft. Review and apply through Supabase migrations only.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  locale text not null default 'en',
  created_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null check (name in ('client','provider','supplier','admin'))
);

create table if not exists public.profile_roles (
  profile_id uuid references public.profiles(id) on delete cascade,
  role_id uuid references public.roles(id) on delete cascade,
  primary key (profile_id, role_id)
);

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organisation_type text not null check (organisation_type in ('client','provider','supplier')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.organisation_members (
  organisation_id uuid references public.organisations(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner','admin','member')),
  primary key (organisation_id, profile_id)
);

create table if not exists public.provider_profiles (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid unique not null references public.organisations(id) on delete cascade,
  summary text,
  verification_status text not null default 'unsubmitted' check (verification_status in ('unsubmitted','pending','verified','rejected')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.provider_services (
  id uuid primary key default gen_random_uuid(),
  provider_profile_id uuid not null references public.provider_profiles(id) on delete cascade,
  category text not null,
  name text not null
);

create table if not exists public.provider_service_areas (
  provider_profile_id uuid references public.provider_profiles(id) on delete cascade,
  country_code char(2) not null,
  region text not null default '',
  primary key (provider_profile_id, country_code, region)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  client_organisation_id uuid not null references public.organisations(id),
  title text not null,
  description text not null,
  category text not null,
  status text not null default 'open' check (status in ('draft','open','quoted','awarded','cancelled','completed')),
  budget_amount numeric,
  budget_currency char(3),
  country_code char(2),
  region text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  byte_size bigint not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.saved_projects (
  profile_id uuid references public.profiles(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, project_id)
);

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  provider_profile_id uuid not null references public.provider_profiles(id),
  cover_letter text not null,
  amount numeric not null,
  currency char(3) not null,
  status text not null default 'submitted' check (status in ('submitted','withdrawn','accepted','declined')),
  created_at timestamptz not null default now()
);

create table if not exists public.proposal_files (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  byte_size bigint not null,
  created_at timestamptz not null default now()
);

create table if not exists public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  provider_profile_id uuid not null references public.provider_profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  documents jsonb not null default '[]',
  reviewer_id uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name jsonb not null
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.profile_roles enable row level security;
alter table public.organisations enable row level security;
alter table public.organisation_members enable row level security;
alter table public.provider_profiles enable row level security;
alter table public.provider_services enable row level security;
alter table public.provider_service_areas enable row level security;
alter table public.projects enable row level security;
alter table public.project_files enable row level security;
alter table public.saved_projects enable row level security;
alter table public.proposals enable row level security;
alter table public.proposal_files enable row level security;
alter table public.verification_requests enable row level security;
alter table public.categories enable row level security;
alter table public.audit_log enable row level security;

create policy "Own profile read" on public.profiles for select using (id = auth.uid());
create policy "Own profile write" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "Published providers are public" on public.provider_profiles for select using (published = true);
create policy "Open projects are public" on public.projects for select using (status = 'open');
create policy "Published categories are public" on public.categories for select using (true);

insert into storage.buckets (id, name, public) values
  ('marketplace-documents', 'marketplace-documents', false)
on conflict (id) do nothing;

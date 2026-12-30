-- Heavens Inc. Database Schema
-- Draft for review - needs lawyer approval for legal text
-- Apply through the tracked Supabase migration workflow. For an approved empty-project
-- SQL Editor bootstrap, wrap the script in a transaction and record its version.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ROLES
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null check (name in ('client', 'professional', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  locale text not null default 'en' check (locale in ('en', 'fr', 'es', 'ar', 'zh')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Super-admin assignments are separate from public account registration.
create table if not exists public.super_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  telephone text,
  service text not null,
  budget text,
  location text,
  description text not null,
  consent boolean not null check (consent),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

-- USERS table (extends auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  public_slug text unique,
  full_name text,
  company_name text,
  photo_url text,
  email text not null,
  phone text,
  whatsapp text,
  contact_method text check (contact_method in ('email', 'phone', 'whatsapp')),
  country text not null,
  city text,
  area text,
  areas_served text[], -- array of areas for professionals
  languages text[] not null default array['en'], -- array of language codes
  currency char(3) not null default 'USD' check (currency in ('USD', 'EUR', 'XOF', 'GBP', 'CNY')),
  client_type text, -- individual, company
  provider_category text check (provider_category in ('design', 'construction_engineering', 'product_supplier')),
  entity_type text check (entity_type in ('company', 'individual')),
  trades text[], -- approved trade slugs for public profile filtering
  services text[], -- approved service slugs
  experience_years int,
  team_size int,
  registration_number text,
  price_range_min numeric,
  price_range_max numeric,
  availability text check (availability in ('available', 'busy')),
  profile_completeness int default 0 check (profile_completeness between 0 and 100),
  terms_version text,
  terms_accepted_at timestamptz,
  marketing_consent boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- USER_ROLES junction table
create table if not exists public.user_roles (
  user_id uuid references public.users(id) on delete cascade,
  role_id uuid references public.roles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

-- TRADES (e.g., contractor, engineer, architect, designer, electrician, plumber, mason, painter)
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name jsonb not null, -- {en: "Contractor", fr: "Entrepreneur"}
  created_at timestamptz not null default now()
);

-- SERVICES (specific services within trades)
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid references public.trades(id) on delete cascade,
  slug text unique not null,
  name jsonb not null,
  created_at timestamptz not null default now()
);

-- PROJECT TYPES
create table if not exists public.project_types (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name jsonb not null,
  created_at timestamptz not null default now()
);

-- DESIGN STYLES
create table if not exists public.design_styles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name jsonb not null,
  created_at timestamptz not null default now()
);

-- PORTFOLIO ITEMS
create table if not exists public.portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  title text not null,
  description text,
  project_type_id uuid references public.project_types(id),
  design_style_id uuid references public.design_styles(id),
  location text,
  year int,
  published boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- PORTFOLIO IMAGES
create table if not exists public.portfolio_images (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid references public.portfolios(id) on delete cascade,
  storage_path text not null,
  display_order int default 0,
  created_at timestamptz not null default now()
);

-- DOCUMENTS (verification documents, licences, certificates)
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  document_type text not null check (document_type in ('licence', 'certificate', 'registration', 'insurance', 'other')),
  name text not null,
  storage_path text not null,
  mime_type text not null,
  byte_size bigint not null,
  verified boolean default false,
  verified_at timestamptz,
  verified_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

-- JOBS
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.users(id) on delete cascade,
  title text not null,
  description text not null,
  project_type_id uuid references public.project_types(id),
  design_style_id uuid references public.design_styles(id),
  trade_id uuid references public.trades(id),
  location text not null,
  size text, -- e.g., "100m2", "5 bedrooms"
  budget_amount numeric,
  budget_currency char(3) not null check (budget_currency in ('USD', 'EUR', 'XOF', 'GBP', 'CNY')),
  team_size_preference text,
  language_preference text[],
  status text not null default 'submitted' check (status in (
    'submitted', 'under_review', 'published', 'matching', 'quotes_received',
    'meeting_planned', 'professional_chosen', 'contract_signed',
    'in_progress', 'completed', 'cancelled'
  )),
  views int default 0,
  deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- JOB FILES
create table if not exists public.job_files (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  byte_size bigint not null,
  created_at timestamptz not null default now()
);

-- MATCHES (job-professional matching)
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete cascade,
  professional_id uuid references public.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  matched_by uuid references public.users(id), -- admin who made the match
  created_at timestamptz not null default now(),
  unique(job_id, professional_id)
);

-- QUOTES
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete cascade,
  professional_id uuid references public.users(id) on delete cascade,
  amount numeric not null,
  currency char(3) not null check (currency in ('USD', 'EUR', 'XOF', 'GBP', 'CNY')),
  description text,
  estimated_duration text,
  status text not null default 'submitted' check (status in ('submitted', 'withdrawn', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- QUOTE FILES
create table if not exists public.quote_files (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid references public.quotes(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  byte_size bigint not null,
  created_at timestamptz not null default now()
);

-- MEETINGS
create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete cascade,
  client_id uuid references public.users(id) on delete cascade,
  professional_id uuid references public.users(id) on delete cascade,
  scheduled_at timestamptz not null,
  location text, -- physical address or online link
  notes text,
  status text not null default 'planned' check (status in ('planned', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- MESSAGES
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.users(id) on delete cascade,
  recipient_id uuid references public.users(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete cascade,
  subject text,
  content text not null,
  read boolean default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  link text,
  read boolean default false,
  created_at timestamptz not null default now()
);

-- CONTRACTS
create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete cascade,
  client_id uuid references public.users(id) on delete cascade,
  professional_id uuid references public.users(id) on delete cascade,
  contract_value numeric not null,
  currency char(3) not null check (currency in ('USD', 'EUR', 'XOF', 'GBP', 'CNY')),
  commission_percentage numeric not null check (commission_percentage between 0 and 100),
  commission_payer text not null check (commission_payer in ('client', 'professional')),
  commission_terms_version text,
  client_commission_terms_accepted_at timestamptz,
  professional_commission_terms_accepted_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'signed', 'active', 'completed', 'cancelled')),
  signed_at timestamptz,
  terms jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- COMMISSIONS
create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid references public.contracts(id) on delete cascade,
  amount numeric not null,
  currency char(3) not null check (currency in ('USD', 'EUR', 'XOF', 'GBP', 'CNY')),
  status text not null default 'due' check (status in ('due', 'partially_paid', 'paid', 'waived')),
  due_date timestamptz,
  paid_amount numeric default 0,
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- SETTINGS (admin-configurable)
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);

-- ACTIVITY LOGS
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}',
  ip_address text,
  created_at timestamptz not null default now()
);

-- SAVED JOBS
create table if not exists public.saved_jobs (
  user_id uuid references public.users(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

-- CATEGORIES (for jobs, professionals, work)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('job', 'professional', 'work')),
  slug text unique not null,
  name jsonb not null,
  parent_id uuid references public.categories(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- LOCATIONS
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null,
  region text,
  city text,
  slug text unique not null,
  name jsonb not null,
  created_at timestamptz not null default now()
);

-- PROFESSIONAL STATUS
create table if not exists public.professional_status (
  user_id uuid primary key references public.users(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'pending_review', 'approved', 'rejected', 'suspended')),
  rejection_reason text,
  reviewed_by uuid references public.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.super_admins enable row level security;
alter table public.inquiries enable row level security;
alter table public.users enable row level security;
alter table public.user_roles enable row level security;
alter table public.trades enable row level security;
alter table public.services enable row level security;
alter table public.project_types enable row level security;
alter table public.design_styles enable row level security;
alter table public.portfolios enable row level security;
alter table public.portfolio_images enable row level security;
alter table public.documents enable row level security;
alter table public.jobs enable row level security;
alter table public.job_files enable row level security;
alter table public.matches enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_files enable row level security;
alter table public.meetings enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.contracts enable row level security;
alter table public.commissions enable row level security;
alter table public.settings enable row level security;
alter table public.activity_logs enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.categories enable row level security;
alter table public.locations enable row level security;
alter table public.professional_status enable row level security;

alter table public.contracts
  add column if not exists commission_terms_version text,
  add column if not exists client_commission_terms_accepted_at timestamptz,
  add column if not exists professional_commission_terms_accepted_at timestamptz;

create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.super_admins sa where sa.user_id = auth.uid()
  ) or exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid() and r.name = 'admin'
  );
$$;

create or replace function public.is_current_user_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.super_admins sa where sa.user_id = auth.uid()
  );
$$;

create or replace function public.is_public_professional(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    join public.user_roles ur on ur.user_id = u.id
    join public.roles r on r.id = ur.role_id
    join public.professional_status ps on ps.user_id = u.id
    where u.id = target_user_id
      and r.name = 'professional'
      and ps.status = 'approved'
      and u.public_slug is not null
  );
$$;

create or replace function public.is_public_portfolio_image(target_storage_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.portfolio_images pi
    join public.portfolios p on p.id = pi.portfolio_id
    where pi.storage_path = target_storage_path
      and p.published = true
      and public.is_public_professional(p.user_id)
  );
$$;

revoke all on function public.is_current_user_admin() from public;
revoke all on function public.is_current_user_super_admin() from public;
revoke all on function public.is_public_professional(uuid) from public;
revoke all on function public.is_public_portfolio_image(text) from public;
grant execute on function public.is_current_user_admin() to authenticated;
grant execute on function public.is_current_user_super_admin() to authenticated;
grant execute on function public.is_public_professional(uuid) to anon, authenticated;
grant execute on function public.is_public_portfolio_image(text) to anon, authenticated;

revoke all on public.super_admins from anon, authenticated;
grant select on public.super_admins to authenticated;
grant select on public.roles, public.user_roles to authenticated;
grant select, update on public.inquiries to authenticated;
grant insert on public.inquiries to service_role;

insert into public.roles (name)
values ('client'), ('professional'), ('admin')
on conflict (name) do nothing;

create or replace view public.professional_directory
with (security_invoker = false)
as
select
  u.id as professional_id,
  u.public_slug as slug,
  u.full_name,
  u.company_name,
  u.photo_url,
  u.country,
  u.city,
  u.areas_served,
  u.languages,
  u.trades,
  u.services,
  u.experience_years,
  u.team_size,
  u.price_range_min,
  u.price_range_max,
  u.currency,
  u.availability
from public.users u
where public.is_public_professional(u.id);

grant select on public.professional_directory to anon, authenticated;

create or replace view public.published_portfolios
with (security_invoker = false)
as
select
  p.id,
  p.title,
  p.description,
  p.location,
  p.year,
  pt.slug as project_type_slug,
  pt.name as project_type_name,
  ds.slug as design_style_slug,
  ds.name as design_style_name
from public.portfolios p
left join public.project_types pt on pt.id = p.project_type_id
left join public.design_styles ds on ds.id = p.design_style_id
where p.published = true
  and public.is_public_professional(p.user_id);

grant select on public.published_portfolios to anon, authenticated;

create or replace view public.published_jobs
with (security_invoker = false)
as
select
  j.id,
  j.title,
  j.description,
  j.location,
  j.size,
  j.budget_amount,
  j.budget_currency,
  j.views,
  j.deadline,
  j.created_at,
  j.status,
  t.slug as trade_slug,
  t.name as trade_name,
  pt.slug as project_type_slug,
  pt.name as project_type_name,
  ds.slug as design_style_slug,
  ds.name as design_style_name
from public.jobs j
left join public.trades t on t.id = j.trade_id
left join public.project_types pt on pt.id = j.project_type_id
left join public.design_styles ds on ds.id = j.design_style_id
where j.status in ('published', 'matching');

grant select on public.published_jobs to anon, authenticated;

-- RLS POLICIES

create policy "Users can view own account profile" on public.profiles for select using (id = auth.uid());
create policy "Users can create own account profile" on public.profiles for insert with check (id = auth.uid());
create policy "Users can update own account profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "Admins can view all account profiles" on public.profiles for select using (public.is_current_user_admin());

create policy "Admins can view inquiries" on public.inquiries for select using (public.is_current_user_admin());
create policy "Admins can update inquiries" on public.inquiries for update using (public.is_current_user_admin()) with check (public.is_current_user_admin());
create policy "Super admins can view their own assignment" on public.super_admins for select using (user_id = auth.uid());

-- Users can read/update their own profile
create policy "Users can view own profile" on public.users for select using (id = auth.uid());
create policy "Users can update own profile" on public.users for update using (id = auth.uid());
create policy "Admins can view all users" on public.users for select using (public.is_current_user_admin());
create policy "Admins can update all users" on public.users for update using (public.is_current_user_admin());
create policy "Accepted commission terms release participant contacts" on public.users for select using (
  exists (
    select 1
    from public.contracts c
    where (
      (c.client_id = auth.uid() and c.professional_id = public.users.id)
      or (c.professional_id = auth.uid() and c.client_id = public.users.id)
    )
      and c.status in ('signed', 'active', 'completed')
      and c.client_commission_terms_accepted_at is not null
      and c.professional_commission_terms_accepted_at is not null
      and c.commission_terms_version is not null
  )
);

-- User roles
create policy "Users can view own roles" on public.user_roles for select using (user_id = auth.uid());
create policy "Admins can view all roles" on public.user_roles for select using (public.is_current_user_admin());
create policy "Users can view their assigned role names" on public.roles for select using (
  exists (select 1 from public.user_roles ur where ur.role_id = public.roles.id and ur.user_id = auth.uid())
);

-- Public data
create policy "Trades are public" on public.trades for select using (true);
create policy "Services are public" on public.services for select using (true);
create policy "Project types are public" on public.project_types for select using (true);
create policy "Design styles are public" on public.design_styles for select using (true);
create policy "Categories are public" on public.categories for select using (true);
create policy "Locations are public" on public.locations for select using (true);

-- Published portfolios are public
create policy "Users can view own portfolios" on public.portfolios for select using (user_id = auth.uid());
create policy "Users can create own portfolios" on public.portfolios for insert with check (user_id = auth.uid());
create policy "Users can update own portfolios" on public.portfolios for update using (user_id = auth.uid());
create policy "Published approved professional portfolios are public" on public.portfolios for select using (
  published = true and public.is_public_professional(user_id)
);
create policy "Users can view own portfolio images" on public.portfolio_images for select using (
  exists (select 1 from public.portfolios p where p.id = portfolio_id and p.user_id = auth.uid())
);
create policy "Users can upload own portfolio images" on public.portfolio_images for insert with check (
  exists (select 1 from public.portfolios p where p.id = portfolio_id and p.user_id = auth.uid())
);
create policy "Images in public portfolios are public" on public.portfolio_images for select using (
  exists (
    select 1
    from public.portfolios p
    where p.id = portfolio_id
      and p.published = true
      and public.is_public_professional(p.user_id)
  )
);

-- Documents are private
create policy "Users can view own documents" on public.documents for select using (user_id = auth.uid());
create policy "Users can upload own documents" on public.documents for insert with check (
  user_id = auth.uid() and verified = false and verified_at is null and verified_by is null
);
create policy "Admins can view all documents" on public.documents for select using (
  public.is_current_user_admin()
);

-- Jobs
create policy "Users can view own jobs" on public.jobs for select using (client_id = auth.uid());
create policy "Users can create jobs" on public.jobs for insert with check (
  client_id = auth.uid() and status = 'submitted'
);
create policy "Users can update own jobs" on public.jobs for update
using (client_id = auth.uid())
with check (client_id = auth.uid() and status in ('submitted', 'under_review'));
create policy "Admins can view all jobs" on public.jobs for select using (public.is_current_user_admin());
create policy "Admins can update all jobs" on public.jobs for update
using (public.is_current_user_admin())
with check (public.is_current_user_admin());

-- Job files are private
create policy "Users can view own job files" on public.job_files for select using (
  exists (select 1 from public.jobs where id = job_id and client_id = auth.uid())
);
create policy "Users can upload job files" on public.job_files for insert with check (
  exists (select 1 from public.jobs where id = job_id and client_id = auth.uid())
);

-- Matches
create policy "Users can view own matches" on public.matches for select using (
  job_id in (select id from public.jobs where client_id = auth.uid()) or
  professional_id = auth.uid()
);
create policy "Admins can view all matches" on public.matches for select using (public.is_current_user_admin());

-- Quotes
create policy "Users can view own quotes" on public.quotes for select using (
  professional_id = auth.uid() or
  exists (select 1 from public.jobs where id = job_id and client_id = auth.uid())
);
create policy "Professionals can create quotes" on public.quotes for insert with check (
  professional_id = auth.uid() and status = 'submitted'
);
create policy "Professionals can update own quotes" on public.quotes for update
using (professional_id = auth.uid())
with check (professional_id = auth.uid() and status in ('submitted', 'withdrawn'));

-- Messages
create policy "Users can view own messages" on public.messages for select using (sender_id = auth.uid() or recipient_id = auth.uid());
create policy "Users can send messages" on public.messages for insert with check (sender_id = auth.uid());
revoke update on public.messages from authenticated;
grant update (read, read_at) on public.messages to authenticated;
create policy "Users can update read status" on public.messages for update
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

-- Notifications
create policy "Users can view own notifications" on public.notifications for select using (user_id = auth.uid());
revoke update on public.notifications from authenticated;
grant update (read) on public.notifications to authenticated;
create policy "Users can update own notifications" on public.notifications for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Contracts - private until both accept
create policy "Users can view own contracts" on public.contracts for select using (
  client_id = auth.uid() or professional_id = auth.uid()
);
create policy "Admins can view all contracts" on public.contracts for select using (
  public.is_current_user_admin()
);

-- Commissions - admin only
create policy "Admins can view commissions" on public.commissions for select using (
  public.is_current_user_admin()
);
create policy "Admins can update commissions" on public.commissions for update using (
  public.is_current_user_admin()
);

-- Settings - admin only
create policy "Admins can view settings" on public.settings for select using (
  public.is_current_user_admin()
);
create policy "Admins can update settings" on public.settings for update using (
  public.is_current_user_admin()
);

-- Activity logs - admin only
create policy "Admins can view activity logs" on public.activity_logs for select using (
  public.is_current_user_admin()
);

-- Professional status
create policy "Users can view own status" on public.professional_status for select using (user_id = auth.uid());
create policy "Admins can view all status" on public.professional_status for select using (
  public.is_current_user_admin()
);
create policy "Admins can update status" on public.professional_status for update using (
  public.is_current_user_admin()
);

-- Storage buckets
insert into storage.buckets (id, name, public) values
  ('documents', 'documents', false),
  ('portfolio-images', 'portfolio-images', false),
  ('job-files', 'job-files', false)
on conflict (id) do nothing;

update storage.buckets set public = false where id = 'portfolio-images';

-- Storage policies
create policy "Users can upload own documents" on storage.objects for insert with check (
  bucket_id = 'documents' and
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can view own documents" on storage.objects for select using (
  bucket_id = 'documents' and
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can view own portfolio images" on storage.objects for select using (
  bucket_id = 'portfolio-images' and
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Published approved portfolio images are public" on storage.objects for select using (
  bucket_id = 'portfolio-images' and
  public.is_public_portfolio_image(name)
);

create policy "Users can upload portfolio images" on storage.objects for insert with check (
  bucket_id = 'portfolio-images' and
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can upload job files" on storage.objects for insert with check (
  bucket_id = 'job-files' and
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can view own job files" on storage.objects for select using (
  bucket_id = 'job-files' and
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Insert initial trades
insert into public.trades (slug, name) values
  ('contractor', '{"en": "Contractor", "fr": "Entrepreneur"}'),
  ('engineer', '{"en": "Engineer", "fr": "Ingénieur"}'),
  ('architect', '{"en": "Architect", "fr": "Architecte"}'),
  ('designer', '{"en": "Designer", "fr": "Designer"}'),
  ('electrician', '{"en": "Electrician", "fr": "Électricien"}'),
  ('plumber', '{"en": "Plumber", "fr": "Plombier"}'),
  ('mason', '{"en": "Mason", "fr": "Maçon"}'),
  ('painter', '{"en": "Painter", "fr": "Peintre"}')
on conflict (slug) do nothing;

-- Insert initial project types
insert into public.project_types (slug, name) values
  ('residential', '{"en": "Residential", "fr": "Résidentiel"}'),
  ('commercial', '{"en": "Commercial", "fr": "Commercial"}'),
  ('industrial', '{"en": "Industrial", "fr": "Industriel"}'),
  ('renovation', '{"en": "Renovation", "fr": "Rénovation"}')
on conflict (slug) do nothing;

-- Insert initial design styles
insert into public.design_styles (slug, name) values
  ('modern', '{"en": "Modern", "fr": "Moderne"}'),
  ('traditional', '{"en": "Traditional", "fr": "Traditionnel"}'),
  ('contemporary', '{"en": "Contemporary", "fr": "Contemporain"}'),
  ('minimalist', '{"en": "Minimalist", "fr": "Minimaliste"}')
on conflict (slug) do nothing;

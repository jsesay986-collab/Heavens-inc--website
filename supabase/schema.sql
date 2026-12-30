create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  summary text not null default '',
  description text not null default '',
  category text not null,
  location text,
  year integer,
  status text not null check (status in ('concept','in_design','under_construction','completed')),
  cover_image text,
  gallery jsonb not null default '[]',
  plans jsonb not null default '[]',
  specifications jsonb not null default '{}',
  model_url text,
  manifest jsonb,
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  telephone text,
  service text,
  budget text,
  location text,
  description text not null,
  consent boolean not null default false,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;
alter table public.inquiries enable row level security;

create policy "Published projects are public" on public.projects for select using (published = true);
create policy "Staff read projects" on public.projects for select to authenticated using (auth.jwt()->>'role' = 'authenticated');
create policy "Staff manage projects" on public.projects for all to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "Staff read inquiries" on public.inquiries for select to authenticated using (auth.uid() is not null);
create policy "Staff update inquiries" on public.inquiries for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);

insert into storage.buckets (id,name,public) values ('project-assets','project-assets',false), ('project-public','project-public',true) on conflict (id) do nothing;

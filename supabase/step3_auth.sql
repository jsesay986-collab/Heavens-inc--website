-- Step 3 draft: apply only after reviewing the MVP schema.
insert into public.roles (name) values ('client'),('provider'),('supplier'),('admin')
on conflict (name) do nothing;

alter table public.provider_profiles
  add column if not exists provider_type text,
  add column if not exists entity_type text,
  add column if not exists country text,
  add column if not exists phone text;

-- Profile creation should be handled transactionally by authenticated server code.
-- The policies below are deliberately minimal and require multi-account RLS review.
drop policy if exists "Own profile read" on public.profiles;
create policy "Own profile read" on public.profiles for select using (id = auth.uid());
drop policy if exists "Own profile write" on public.profiles;
create policy "Own profile write" on public.profiles for insert with check (id = auth.uid());
create policy "Own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profile_roles pr
    join public.roles r on r.id = pr.role_id
    where pr.profile_id = auth.uid() and r.name = 'admin'
  );
$$;

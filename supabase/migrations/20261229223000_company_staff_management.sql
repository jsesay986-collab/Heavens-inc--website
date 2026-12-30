-- Company staff are distinct from public client and professional accounts.
-- Only server-side management routes may create invitations, staff memberships,
-- or profile access grants.

create table public.company_staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('manager', 'staff')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.company_staff_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role text not null check (role in ('manager', 'staff')),
  invited_by uuid not null references auth.users(id) on delete restrict,
  auth_user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked', 'expired', 'failed')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz
);

create unique index company_staff_invitations_pending_email_idx
  on public.company_staff_invitations (lower(email))
  where status = 'pending';

create table public.staff_profile_access (
  staff_user_id uuid not null references public.company_staff_members(user_id) on delete cascade,
  profile_user_id uuid not null references public.users(id) on delete cascade,
  can_view_contact boolean not null default false,
  granted_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (staff_user_id, profile_user_id)
);

alter table public.company_staff_members enable row level security;
alter table public.company_staff_invitations enable row level security;
alter table public.staff_profile_access enable row level security;

revoke all on public.company_staff_members from anon, authenticated;
revoke all on public.company_staff_invitations from anon, authenticated;
revoke all on public.staff_profile_access from anon, authenticated;
grant select on public.company_staff_members, public.company_staff_invitations, public.staff_profile_access to authenticated;

create or replace function public.is_current_user_company_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_current_user_admin() or exists (
    select 1
    from public.company_staff_members m
    where m.user_id = auth.uid()
      and m.role = 'manager'
      and m.status = 'active'
  );
$$;

create or replace function public.accept_company_staff_invitation(target_invitation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  invitation public.company_staff_invitations%rowtype;
  current_email text;
begin
  if auth.uid() is null then
    return false;
  end if;

  current_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  select *
  into invitation
  from public.company_staff_invitations i
  where i.id = target_invitation_id
  for update;

  if not found
    or invitation.status <> 'pending'
    or invitation.expires_at <= now()
    or lower(invitation.email) <> current_email
    or (invitation.auth_user_id is not null and invitation.auth_user_id <> auth.uid())
    or exists (select 1 from public.company_staff_members m where m.user_id = auth.uid())
  then
    return false;
  end if;

  insert into public.company_staff_members (user_id, role, status, invited_by)
  values (auth.uid(), invitation.role, 'active', invitation.invited_by);

  insert into public.profiles (id, display_name, locale)
  values (
    auth.uid(),
    coalesce(nullif(trim(auth.jwt() -> 'user_metadata' ->> 'company_staff_display_name'), ''), current_email),
    'en'
  )
  on conflict (id) do update
  set display_name = excluded.display_name;

  update public.company_staff_invitations
  set status = 'accepted',
      auth_user_id = auth.uid(),
      accepted_at = now()
  where id = invitation.id;

  return true;
end;
$$;

revoke all on function public.is_current_user_company_manager() from public;
grant execute on function public.is_current_user_company_manager() to authenticated;
revoke all on function public.accept_company_staff_invitation(uuid) from public;
grant execute on function public.accept_company_staff_invitation(uuid) to authenticated;

create policy "Company staff can view own membership"
  on public.company_staff_members
  for select
  using (user_id = auth.uid());

create policy "Managers can view company staff"
  on public.company_staff_members
  for select
  using (public.is_current_user_company_manager());

create policy "Managers can view staff invitations"
  on public.company_staff_invitations
  for select
  using (public.is_current_user_company_manager());

create policy "Staff can view their profile access grants"
  on public.staff_profile_access
  for select
  using (staff_user_id = auth.uid());

create policy "Managers can view profile access grants"
  on public.staff_profile_access
  for select
  using (public.is_current_user_company_manager());

import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { isConfirmedSignedInUser } from "@/lib/admin/auth-filter";
import { isAccountSuspended } from "@/lib/auth/account-status";
import { isMissingStaffManagementSchemaError } from "@/lib/management/schema-status";

export type ManagedAccount = {
  id: string;
  displayName: string;
  companyName: string | null;
  email: string;
  phone: string | null;
  location: string;
  locale: string;
  providerCategory: string | null;
  entityType: string | null;
  services: string[];
  roles: string[];
  emailConfirmed: boolean;
  hasSignedIn: boolean;
  suspended: boolean;
  lastSignInAt: string | null;
  createdAt: string;
};

export type ManagedStaffMember = {
  id: string;
  email: string;
  displayName: string;
  role: "manager" | "staff";
  status: "active" | "suspended";
  isSuperAdmin: boolean;
  lastSignInAt: string | null;
  assignedProfileCount: number;
};

export type ManagedInvitation = {
  id: string;
  email: string;
  role: "manager" | "staff";
  createdAt: string;
  expiresAt: string;
};

export type ManagedProfileAccess = {
  staffUserId: string;
  profileUserId: string;
  canViewContact: boolean;
};

export type ManagementWorkspace = {
  accounts: ManagedAccount[];
  staff: ManagedStaffMember[];
  staffManagementReady: boolean;
  invitations: ManagedInvitation[];
  profileAccess: ManagedProfileAccess[];
  metrics: {
    totalAccounts: number;
    confirmedAccounts: number;
    accountsWithFirstLogin: number;
    activeAccountsLast30Days: number;
    pendingInvitations: number;
    totalStaff: number;
    staffActiveLast30Days: number;
    professionalsAwaitingReview: number;
  };
};

export type ManagementWorkspaceResult =
  | { status: "ready"; data: ManagementWorkspace }
  | { status: "unconfigured" }
  | { status: "error"; error: unknown };

export async function loadManagementWorkspace(admin: SupabaseClient): Promise<ManagementWorkspaceResult> {
  const [authUsers, accountsResult, profilesResult, roleAssignmentsResult, superAdminsResult, statusResult, staffResult, invitationsResult, accessGrantsResult] =
    await Promise.all([
      loadAllAuthUsers(admin),
      admin.from("users").select("id, full_name, company_name, email, phone, country, city, provider_category, entity_type, services, created_at"),
      admin.from("profiles").select("id, display_name, locale"),
      admin.from("user_roles").select("user_id, role_id"),
      admin.from("super_admins").select("user_id"),
      admin.from("professional_status").select("user_id, status"),
      admin.from("company_staff_members").select("user_id, role, status"),
      admin.from("company_staff_invitations").select("id, email, role, created_at, expires_at").eq("status", "pending"),
      admin.from("staff_profile_access").select("staff_user_id, profile_user_id, can_view_contact"),
    ]);

  if ("error" in authUsers) return { status: "error", error: authUsers.error };
  const queryError =
    accountsResult.error ??
    profilesResult.error ??
    roleAssignmentsResult.error ??
    superAdminsResult.error ??
    statusResult.error;
  if (queryError) return { status: "error", error: queryError };
  const staffManagementErrors = [staffResult.error, invitationsResult.error, accessGrantsResult.error].filter(Boolean);
  const staffManagementReady = staffManagementErrors.length === 0;
  if (
    !staffManagementReady &&
    !staffManagementErrors.every((error) => isMissingStaffManagementSchemaError(error))
  ) {
    return { status: "error", error: staffManagementErrors[0] };
  }

  const authUsersById = new Map(authUsers.users.map((user) => [user.id, user]));
  const profilesById = new Map((profilesResult.data ?? []).map((profile) => [profile.id, profile]));
  const roleIds = [...new Set((roleAssignmentsResult.data ?? []).map(({ role_id }) => role_id))];
  const roleNamesResult = roleIds.length
    ? await admin.from("roles").select("id, name").in("id", roleIds)
    : null;
  if (roleNamesResult?.error) return { status: "error", error: roleNamesResult.error };

  const roleNamesById = new Map((roleNamesResult?.data ?? []).map((role) => [role.id, role.name]));
  const roleNamesByUserId = new Map<string, string[]>();
  for (const assignment of roleAssignmentsResult.data ?? []) {
    const roleName = roleNamesById.get(assignment.role_id);
    if (!roleName) continue;
    const roles = roleNamesByUserId.get(assignment.user_id) ?? [];
    roles.push(roleName);
    roleNamesByUserId.set(assignment.user_id, roles);
  }

  const superAdminIds = new Set((superAdminsResult.data ?? []).map(({ user_id }) => user_id));
  const accounts = (accountsResult.data ?? []).map((account) => {
    const authUser = authUsersById.get(account.id);
    const profile = profilesById.get(account.id);
    const roles = [...(roleNamesByUserId.get(account.id) ?? [])];
    if (superAdminIds.has(account.id)) roles.push("super_admin");
    const emailConfirmed = authUser ? isConfirmedSignedInUser(authUser) || Boolean(authUser.email_confirmed_at) : false;
    const lastSignInAt = authUser?.last_sign_in_at ?? null;

    return {
      id: account.id,
      displayName: profile?.display_name || account.full_name || "",
      companyName: account.company_name,
      email: authUser?.email ?? account.email,
      phone: account.phone,
      location: [account.city, account.country].filter(Boolean).join(", "),
      locale: profile?.locale ?? "en",
      providerCategory: account.provider_category,
      entityType: account.entity_type,
      services: account.services ?? [],
      roles,
      emailConfirmed,
      hasSignedIn: Boolean(lastSignInAt),
      suspended: isAccountSuspended(authUser?.banned_until),
      lastSignInAt,
      createdAt: account.created_at,
    };
  }).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const companyStaff = staffManagementReady ? staffResult.data ?? [] : [];
  const grantsByStaffId = new Map<string, number>();
  for (const grant of staffManagementReady ? accessGrantsResult.data ?? [] : []) {
    grantsByStaffId.set(grant.staff_user_id, (grantsByStaffId.get(grant.staff_user_id) ?? 0) + 1);
  }
  const staff: ManagedStaffMember[] = companyStaff.map((member) => {
    const authUser = authUsersById.get(member.user_id);
    return {
      id: member.user_id,
      email: authUser?.email ?? "",
      displayName: profilesById.get(member.user_id)?.display_name ?? "",
      role: member.role,
      status: member.status,
      isSuperAdmin: superAdminIds.has(member.user_id),
      lastSignInAt: authUser?.last_sign_in_at ?? null,
      assignedProfileCount: grantsByStaffId.get(member.user_id) ?? 0,
    };
  }).sort((a, b) => a.email.localeCompare(b.email));

  const now = Date.now();
  const last30Days = now - 30 * 24 * 60 * 60 * 1000;
  const activeLast30Days = (signInAt: string | null) =>
    signInAt !== null && Date.parse(signInAt) >= last30Days;
  const professionalUserIds = new Set(
    (roleAssignmentsResult.data ?? [])
      .filter((assignment) => roleNamesById.get(assignment.role_id) === "professional")
      .map(({ user_id }) => user_id),
  );
  const profileUserIds = new Set(accounts.map(({ id }) => id));
  const validInvitations = (staffManagementReady ? invitationsResult.data ?? [] : []).filter(
    (invitation) => Date.parse(invitation.expires_at) > now,
  );

  return {
    status: "ready",
    data: {
      accounts,
      staff,
      staffManagementReady,
      invitations: validInvitations.map((invitation) => ({
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        createdAt: invitation.created_at,
        expiresAt: invitation.expires_at,
      })),
      profileAccess: (staffManagementReady ? accessGrantsResult.data ?? [] : []).map((grant) => ({
        staffUserId: grant.staff_user_id,
        profileUserId: grant.profile_user_id,
        canViewContact: grant.can_view_contact,
      })),
      metrics: {
        totalAccounts: accounts.length,
        confirmedAccounts: accounts.filter(({ emailConfirmed }) => emailConfirmed).length,
        accountsWithFirstLogin: accounts.filter(({ hasSignedIn }) => hasSignedIn).length,
        activeAccountsLast30Days: accounts.filter(({ lastSignInAt }) => activeLast30Days(lastSignInAt)).length,
        pendingInvitations: validInvitations.length,
        totalStaff: staff.filter(({ status }) => status === "active").length,
        staffActiveLast30Days: staff.filter(({ status, lastSignInAt }) => status === "active" && activeLast30Days(lastSignInAt)).length,
        professionalsAwaitingReview: (statusResult.data ?? []).filter(
          ({ status, user_id }) => status === "pending_review" && profileUserIds.has(user_id) && professionalUserIds.has(user_id),
        ).length,
      },
    },
  };
}

export type StaffAssignedProfile = {
  id: string;
  displayName: string;
  companyName: string | null;
  accountType: string;
  location: string;
  services: string[];
  email: string | null;
  phone: string | null;
  createdAt: string;
};

export type StaffProfilesResult =
  | { status: "ready"; profiles: StaffAssignedProfile[] }
  | { status: "error"; error: unknown };

export async function loadStaffAssignedProfiles(
  admin: SupabaseClient,
  staffUserId: string,
): Promise<StaffProfilesResult> {
  const { data: grants, error: grantsError } = await admin
    .from("staff_profile_access")
    .select("profile_user_id, can_view_contact")
    .eq("staff_user_id", staffUserId);
  if (grantsError) return { status: "error", error: grantsError };
  if (!grants?.length) return { status: "ready", profiles: [] };

  const profileIds = grants.map(({ profile_user_id }) => profile_user_id);
  const [usersResult, profilesResult, rolesResult] = await Promise.all([
    admin.from("users").select("id, full_name, company_name, email, phone, country, city, services, created_at").in("id", profileIds),
    admin.from("profiles").select("id, display_name").in("id", profileIds),
    admin.from("user_roles").select("user_id, role_id").in("user_id", profileIds),
  ]);
  const queryError = usersResult.error ?? profilesResult.error ?? rolesResult.error;
  if (queryError) return { status: "error", error: queryError };

  const roleIds = [...new Set((rolesResult.data ?? []).map(({ role_id }) => role_id))];
  const roleNamesResult = roleIds.length
    ? await admin.from("roles").select("id, name").in("id", roleIds)
    : null;
  if (roleNamesResult?.error) return { status: "error", error: roleNamesResult.error };

  const roleNamesById = new Map((roleNamesResult?.data ?? []).map((role) => [role.id, role.name]));
  const rolesByUserId = new Map<string, string[]>();
  for (const assignment of rolesResult.data ?? []) {
    const name = roleNamesById.get(assignment.role_id);
    if (!name) continue;
    const names = rolesByUserId.get(assignment.user_id) ?? [];
    names.push(name);
    rolesByUserId.set(assignment.user_id, names);
  }

  const profilesById = new Map((profilesResult.data ?? []).map((profile) => [profile.id, profile]));
  const grantsByProfileId = new Map(grants.map((grant) => [grant.profile_user_id, grant]));
  const assignedProfiles: StaffAssignedProfile[] = (usersResult.data ?? []).map((account) => {
    const grant = grantsByProfileId.get(account.id);
    return {
      id: account.id,
      displayName: profilesById.get(account.id)?.display_name || account.full_name || "",
      companyName: account.company_name,
      accountType: (rolesByUserId.get(account.id) ?? []).join(", "),
      location: [account.city, account.country].filter(Boolean).join(", "),
      services: account.services ?? [],
      email: grant?.can_view_contact ? account.email : null,
      phone: grant?.can_view_contact ? account.phone : null,
      createdAt: account.created_at,
    };
  }).sort((a, b) => a.displayName.localeCompare(b.displayName));

  return { status: "ready", profiles: assignedProfiles };
}

async function loadAllAuthUsers(admin: SupabaseClient) {
  const users = [];
  const perPage = 1000;
  for (let page = 1; ; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) return { error };
    users.push(...data.users);
    if (data.users.length < perPage) break;
  }
  return { users };
}

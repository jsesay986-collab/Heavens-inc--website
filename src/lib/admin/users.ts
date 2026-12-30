import "server-only";

import { createClient, type User } from "@supabase/supabase-js";
import { isConfirmedSignedInUser } from "@/lib/admin/auth-filter";

export type AdminWorkspaceAccount = {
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
  lastSignInAt: string;
};

export type AdminWorkspaceResult =
  | { status: "ready"; accounts: AdminWorkspaceAccount[] }
  | { status: "unconfigured" }
  | { status: "error"; error: unknown };

export async function loadAdminWorkspaceAccounts(): Promise<AdminWorkspaceResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return { status: "unconfigured" };

  const supabase = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const authUsers: User[] = [];
  const perPage = 1000;

  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) return { status: "error", error };
    authUsers.push(...data.users);
    if (data.users.length < perPage) break;
  }

  const signedInUsers = authUsers
    .filter(isConfirmedSignedInUser)
    .sort((a, b) => Date.parse(b.last_sign_in_at) - Date.parse(a.last_sign_in_at));
  if (signedInUsers.length === 0) return { status: "ready", accounts: [] };

  const userIds = signedInUsers.map(({ id }) => id);
  const [profilesResult, usersResult, assignmentsResult, superAdminsResult] = await Promise.all([
    supabase.from("profiles").select("id, display_name, locale").in("id", userIds),
    supabase.from("users").select("id, full_name, company_name, phone, city, country, provider_category, entity_type, services").in("id", userIds),
    supabase.from("user_roles").select("user_id, role_id").in("user_id", userIds),
    supabase.from("super_admins").select("user_id").in("user_id", userIds),
  ]);

  const profileError = profilesResult.error;
  const usersError = usersResult.error;
  const assignmentsError = assignmentsResult.error;
  const superAdminsError = superAdminsResult.error;
  const queryError = profileError ?? usersError ?? assignmentsError ?? superAdminsError;
  if (queryError) return { status: "error", error: queryError };

  const assignments = assignmentsResult.data ?? [];
  const roleIds = [...new Set(assignments.map(({ role_id }) => role_id))];
  const rolesResult = roleIds.length
    ? await supabase.from("roles").select("id, name").in("id", roleIds)
    : null;
  if (rolesResult?.error) return { status: "error", error: rolesResult.error };

  const profilesById = new Map((profilesResult.data ?? []).map((profile) => [profile.id, profile]));
  const usersById = new Map((usersResult.data ?? []).map((user) => [user.id, user]));
  const roleNamesById = new Map((rolesResult?.data ?? []).map((role) => [role.id, role.name]));
  const roleNamesByUserId = new Map<string, string[]>();

  for (const assignment of assignments) {
    const roleName = roleNamesById.get(assignment.role_id);
    if (!roleName) continue;
    const userRoleNames = roleNamesByUserId.get(assignment.user_id) ?? [];
    userRoleNames.push(roleName);
    roleNamesByUserId.set(assignment.user_id, userRoleNames);
  }

  const superAdminIds = new Set((superAdminsResult.data ?? []).map(({ user_id }) => user_id));
  const accounts = signedInUsers.map((authUser) => {
    const profile = profilesById.get(authUser.id);
    const account = usersById.get(authUser.id);
    const roles = [...(roleNamesByUserId.get(authUser.id) ?? [])];
    if (superAdminIds.has(authUser.id)) roles.push("super_admin");

    return {
      id: authUser.id,
      displayName: profile?.display_name || account?.full_name || "",
      companyName: account?.company_name ?? null,
      email: authUser.email ?? "",
      phone: account?.phone ?? null,
      location: [account?.city, account?.country].filter(Boolean).join(", "),
      locale: profile?.locale ?? "en",
      providerCategory: account?.provider_category ?? null,
      entityType: account?.entity_type ?? null,
      services: account?.services ?? [],
      roles,
      lastSignInAt: authUser.last_sign_in_at,
    };
  });

  return { status: "ready", accounts };
}

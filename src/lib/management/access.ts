import "server-only";

import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAccountSuspended } from "@/lib/auth/account-status";

export type CompanyAccessLevel = "manager" | "staff";

export type CompanyAccessResult =
  | { status: "ready"; admin: SupabaseClient; user: User; accessLevel: CompanyAccessLevel; isSuperAdmin: boolean }
  | { status: "unauthenticated" }
  | { status: "unconfigured" }
  | { status: "error"; error: unknown };

export async function getCompanyAccess(): Promise<CompanyAccessResult> {
  const sessionClient = await createSupabaseServerClient();
  if (!sessionClient) return { status: "unconfigured" };

  const { data: { user }, error: authError } = await sessionClient.auth.getUser();
  if (authError) {
    if (authError.name === "AuthSessionMissingError") return { status: "unauthenticated" };
    console.error("Could not verify company account access.", authError);
    return { status: "error", error: authError };
  }
  if (!user || isAccountSuspended(user.banned_until)) return { status: "unauthenticated" };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return { status: "unconfigured" };

  const admin = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const [superAdminResult, memberResult, roleAssignmentsResult] = await Promise.all([
    admin.from("super_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    admin.from("company_staff_members").select("role, status").eq("user_id", user.id).maybeSingle(),
    admin.from("user_roles").select("role_id").eq("user_id", user.id),
  ]);

  const queryError = superAdminResult.error ?? memberResult.error ?? roleAssignmentsResult.error;
  if (queryError) {
    console.error("Could not load company access permissions.", queryError);
    return { status: "error", error: queryError };
  }

  const roleIds = (roleAssignmentsResult.data ?? []).map(({ role_id }) => role_id);
  const platformRolesResult = roleIds.length
    ? await admin.from("roles").select("name").in("id", roleIds)
    : null;
  if (platformRolesResult?.error) {
    console.error("Could not load company access roles.", platformRolesResult.error);
    return { status: "error", error: platformRolesResult.error };
  }

  const hasAdminRole = (platformRolesResult?.data ?? []).some(({ name }) => name === "admin");
  const isSuperAdmin = Boolean(superAdminResult.data);
  if (isSuperAdmin || hasAdminRole || (memberResult.data?.role === "manager" && memberResult.data.status === "active")) {
    return { status: "ready", admin, user, accessLevel: "manager", isSuperAdmin };
  }
  if (memberResult.data?.role === "staff" && memberResult.data.status === "active") {
    return { status: "ready", admin, user, accessLevel: "staff", isSuperAdmin: false };
  }

  return { status: "unauthenticated" };
}

export async function requireCompanyManager() {
  const access = await getCompanyAccess();
  if (access.status === "unauthenticated") redirect("/login");
  if (access.status === "unconfigured") redirect("/login?error=auth-not-configured");
  if (access.status === "error") throw new Error("Could not verify company management access.");
  if (access.accessLevel !== "manager") redirect("/dashboard/staff");
  return access;
}

export async function requireCompanyStaff() {
  const access = await getCompanyAccess();
  if (access.status === "unauthenticated") redirect("/login");
  if (access.status === "unconfigured") redirect("/login?error=auth-not-configured");
  if (access.status === "error") throw new Error("Could not verify company staff access.");
  if (access.accessLevel !== "staff") redirect("/dashboard/management");
  return access;
}

import "server-only";

import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { isAccountSuspended } from "@/lib/auth/account-status";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUserRoles } from "@/lib/auth/user-roles";

export type AdminWorkspaceAccess =
  | { status: "ready"; admin: SupabaseClient; user: User; isSuperAdmin: boolean }
  | { status: "unauthenticated" }
  | { status: "forbidden" }
  | { status: "unconfigured" }
  | { status: "error"; error: unknown };

export async function getAdminWorkspaceAccess(): Promise<AdminWorkspaceAccess> {
  const sessionClient = await createSupabaseServerClient();
  if (!sessionClient) return { status: "unconfigured" };

  const { data: { user }, error: authError } = await sessionClient.auth.getUser();
  if (authError) {
    if (authError.name === "AuthSessionMissingError") return { status: "unauthenticated" };
    console.error("Could not verify admin workspace access.", authError);
    return { status: "error", error: authError };
  }
  if (!user || isAccountSuspended(user.banned_until)) return { status: "unauthenticated" };

  let roles: Awaited<ReturnType<typeof getUserRoles>>;
  try {
    roles = await getUserRoles(user.id);
  } catch (error) {
    console.error("Could not load admin workspace roles.", error);
    return { status: "error", error };
  }
  if (!roles) return { status: "unconfigured" };
  if (!roles.includes("admin") && !roles.includes("super_admin")) return { status: "forbidden" };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return { status: "unconfigured" };

  const admin = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return { status: "ready", admin, user, isSuperAdmin: roles.includes("super_admin") };
}

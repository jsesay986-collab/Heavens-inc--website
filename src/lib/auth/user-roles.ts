import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AccountRole =
  | "client"
  | "professional"
  | "admin"
  | "super_admin"
  | "company_manager"
  | "company_staff";

export async function getUserRoles(userId: string): Promise<AccountRole[] | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [superAdminResult, rolesResult, staffResult] = await Promise.all([
    supabase.from("super_admins").select("user_id").eq("user_id", userId).maybeSingle(),
    supabase.from("user_roles").select("roles(name)").eq("user_id", userId),
    supabase.from("company_staff_members").select("role").eq("user_id", userId).eq("status", "active").maybeSingle(),
  ]);

  if (superAdminResult.error) {
    console.error("Could not verify super-admin access.", superAdminResult.error);
    throw new Error("Could not verify super-admin access.");
  }
  if (rolesResult.error) {
    console.error("Could not load account roles.", rolesResult.error);
    throw new Error("Could not load account roles.");
  }
  if (staffResult.error) {
    console.error("Could not load company staff role.", staffResult.error);
    throw new Error("Could not load company staff role.");
  }

  const roles = new Set<AccountRole>();
  if (superAdminResult.data) roles.add("super_admin");
  if (staffResult.data?.role === "manager") roles.add("company_manager");
  if (staffResult.data?.role === "staff") roles.add("company_staff");
  for (const row of rolesResult.data ?? []) {
    const role = row.roles as { name: string } | { name: string }[] | null;
    const name = Array.isArray(role) ? role[0]?.name : role?.name;
    if (name === "client" || name === "professional" || name === "admin") roles.add(name);
  }
  return [...roles];
}

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUserRoles } from "@/lib/auth/user-roles";
import { isAccountSuspended } from "@/lib/auth/account-status";

export async function requireRole(expected: "client" | "provider" | "admin" | "management" | "company_staff") {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login?error=auth-not-configured");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || isAccountSuspended(user.banned_until)) redirect("/login");
  const roles = await getUserRoles(user.id);
  if (!roles) redirect("/login?error=role-not-configured");
  const allowed = expected === "provider"
    ? roles.includes("professional")
    : expected === "admin"
      ? roles.includes("admin") || roles.includes("super_admin")
      : expected === "management"
        ? roles.includes("admin") || roles.includes("super_admin") || roles.includes("company_manager")
        : expected === "company_staff"
          ? roles.includes("company_staff")
      : roles.includes(expected);
  if (!allowed) redirect("/dashboard");
  return user;
}

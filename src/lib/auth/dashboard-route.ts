import type { AccountRole } from "@/lib/auth/user-roles";

export function getDashboardRoute(roles: AccountRole[]): string {
  if (roles.includes("admin") || roles.includes("super_admin")) return "/dashboard/admin";
  if (roles.includes("company_manager")) return "/dashboard/management";
  if (roles.includes("company_staff")) return "/dashboard/staff";
  if (roles.includes("professional")) return "/dashboard/provider";
  return "/dashboard/buyer";
}

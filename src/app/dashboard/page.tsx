import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUserRoles } from "@/lib/auth/user-roles";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <section className="px-5 pb-20 pt-36">Authentication is not configured.</section>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const roles = await getUserRoles(user.id);
  if (!roles) return <section className="px-5 pb-20 pt-36">Server role lookup is not configured.</section>;
  if (roles.includes("admin") || roles.includes("super_admin") || roles.includes("company_manager")) redirect("/dashboard/management");
  if (roles.includes("company_staff")) redirect("/dashboard/staff");
  if (roles.includes("professional")) redirect("/dashboard/provider");
  redirect("/dashboard/buyer");
}

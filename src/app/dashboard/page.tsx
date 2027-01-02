import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUserRoles } from "@/lib/auth/user-roles";
import { getDashboardRoute } from "@/lib/auth/dashboard-route";
import { isAccountSuspended } from "@/lib/auth/account-status";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <section className="px-5 pb-20 pt-36">Authentication is not configured.</section>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || isAccountSuspended(user.banned_until)) redirect("/login");
  const roles = await getUserRoles(user.id);
  if (!roles) return <section className="px-5 pb-20 pt-36">Server role lookup is not configured.</section>;
  redirect(getDashboardRoute(roles));
}

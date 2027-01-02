import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAccountSuspended } from "@/lib/auth/account-status";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isConfiguredBootstrapAdmin } from "@/lib/admin/bootstrap";

export async function POST() {
  if (!process.env.HEAVENS_ADMIN_EMAIL?.trim()) {
    return NextResponse.json({ error: "setup_not_configured" }, { status: 503 });
  }

  const sessionClient = await createSupabaseServerClient();
  if (!sessionClient) return NextResponse.json({ error: "setup_not_configured" }, { status: 503 });
  const { data: { user }, error: authError } = await sessionClient.auth.getUser();
  if (authError) {
    if (authError.name === "AuthSessionMissingError") {
      return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
    }
    console.error("Could not verify the initial admin account.", authError);
    return NextResponse.json({ error: "setup_failed" }, { status: 500 });
  }
  if (!user || isAccountSuspended(user.banned_until)) {
    return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
  }
  if (!isConfiguredBootstrapAdmin(user.email)) {
    return NextResponse.json({ error: "email_not_authorized" }, { status: 403 });
  }
  if (!user.email_confirmed_at) {
    return NextResponse.json({ error: "email_not_confirmed" }, { status: 403 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    return NextResponse.json({ error: "setup_not_configured" }, { status: 503 });
  }
  const admin = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: existingAdmins, error: lookupError } = await admin
    .from("super_admins")
    .select("user_id")
    .limit(1);
  if (lookupError) {
    console.error("Could not check the initial admin assignment.", lookupError);
    return NextResponse.json({ error: "setup_failed" }, { status: 500 });
  }
  if (existingAdmins.some(({ user_id }) => user_id === user.id)) {
    return NextResponse.json({ ok: true, alreadyConfigured: true });
  }
  if (existingAdmins.length > 0) {
    return NextResponse.json({ error: "setup_already_completed" }, { status: 409 });
  }

  const { error: insertError } = await admin.from("super_admins").insert({ user_id: user.id });
  if (insertError) {
    if (insertError.code === "23505") {
      const { data: assignedAdmin, error: assignedLookupError } = await admin
        .from("super_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!assignedLookupError && assignedAdmin) return NextResponse.json({ ok: true, alreadyConfigured: true });
    }
    console.error("Could not assign the initial Heavens Inc. administrator.", insertError);
    return NextResponse.json({ error: "setup_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

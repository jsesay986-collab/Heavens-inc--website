import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicKey } from "@/lib/supabase/env";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getSupabasePublicKey();
  if (!code || !url || !key) return NextResponse.redirect(new URL("/login", request.url));
  const store = await cookies();
  const supabase = createServerClient(url, key, { cookies: {
    getAll: () => store.getAll(),
    setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)),
  } });
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/login?error=callback", request.url));

  const invitationId = data.user?.user_metadata?.company_staff_invitation_id;
  if (typeof invitationId === "string") {
    const { data: accepted, error: acceptanceError } = await supabase.rpc("accept_company_staff_invitation", {
      target_invitation_id: invitationId,
    });
    if (acceptanceError) {
      console.error("Could not accept a company staff invitation.", acceptanceError);
      return NextResponse.redirect(new URL("/login?error=invite-acceptance", request.url));
    }
    if (!accepted) return NextResponse.redirect(new URL("/login?error=invite-invalid", request.url));
    return NextResponse.redirect(new URL("/auth/update-password", request.url));
  }

  const destination = requestUrl.searchParams.get("next") === "update-password"
    ? "/auth/update-password"
    : "/dashboard";
  return NextResponse.redirect(new URL(destination, request.url));
}

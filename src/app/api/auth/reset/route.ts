import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicKey } from "@/lib/supabase/env";

export async function POST(request: Request) {
  const parsed = z.object({ email: z.string().email() }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getSupabasePublicKey();
  if (!url || !key) return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  const store = await cookies();
  const supabase = createServerClient(url, key, { cookies: {
    getAll: () => store.getAll(),
    setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)),
  } });
  const redirectTo = new URL("/auth/callback", process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
  redirectTo.searchParams.set("next", "update-password");
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: redirectTo.toString(),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

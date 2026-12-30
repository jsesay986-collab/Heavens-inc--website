import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicKey } from "@/lib/supabase/env";

export async function POST(request: Request) {
  const parsed = z.object({ email: z.string().email(), code: z.string().regex(/^\d{6}$/) }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter the 6-digit code." }, { status: 400 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getSupabasePublicKey();
  if (!url || !key) return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  const store = await cookies();
  const supabase = createServerClient(url, key, { cookies: {
    getAll: () => store.getAll(),
    setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)),
  } });
  const { error } = await supabase.auth.verifyOtp({ email: parsed.data.email, token: parsed.data.code, type: "email" });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

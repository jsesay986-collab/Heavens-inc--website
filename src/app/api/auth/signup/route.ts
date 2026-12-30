import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicKey } from "@/lib/supabase/env";

const schema = z.object({
  accountType: z.enum(["buyer", "provider"]),
  providerCategory: z.enum(["design", "construction_engineering", "product_supplier"]).optional(),
  entityType: z.enum(["company", "individual"]).optional(),
  name: z.string().trim().min(2).max(120),
  country: z.string().trim().min(2).max(100),
  city: z.string().trim().max(100).optional(),
  locale: z.enum(["en", "fr"]).default("en"),
  email: z.string().email().max(200),
  phone: z.string().trim().min(5).max(50),
  password: z.string().min(8).max(72),
  services: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
});

function cleanupIncompleteAccount(
  userId: string,
  deleteUser: (id: string) => Promise<{ error: { message: string } | null }>,
) {
  return deleteUser(userId).then(({ error }) => {
    if (error) console.error("Could not remove an incomplete signup account.", error);
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  if (parsed.data.accountType === "provider" && (!parsed.data.providerCategory || !parsed.data.entityType)) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = getSupabasePublicKey();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!url || !anonKey || !serviceKey || (process.env.NODE_ENV === "production" && !siteUrl)) {
    return NextResponse.json({ error: "auth_not_configured" }, { status: 503 });
  }

  const cookieStore = await cookies();
  const auth = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });
  const { data, error } = await auth.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${siteUrl ?? "http://localhost:3000"}/auth/callback` },
  });
  if (error || !data.user || data.user.identities?.length === 0) {
    return NextResponse.json({ error: "signup_failed" }, { status: 400 });
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const removeUser = (userId: string) => admin.auth.admin.deleteUser(userId);
  const { error: profileError } = await admin.from("profiles").upsert({
    id: data.user.id,
    display_name: parsed.data.name,
    locale: parsed.data.locale,
  });
  if (profileError) {
    console.error("Could not save the signup profile.", profileError);
    await cleanupIncompleteAccount(data.user.id, removeUser);
    return NextResponse.json({ error: "signup_failed" }, { status: 500 });
  }

  const { error: userError } = await admin.from("users").insert({
    id: data.user.id,
    full_name: parsed.data.name,
    company_name: parsed.data.accountType === "provider" && parsed.data.entityType === "company" ? parsed.data.name : null,
    email: parsed.data.email,
    phone: parsed.data.phone,
    country: parsed.data.country,
    city: parsed.data.city || null,
    languages: [parsed.data.locale],
    services: parsed.data.services ?? [],
    provider_category: parsed.data.accountType === "provider" ? parsed.data.providerCategory : null,
    entity_type: parsed.data.accountType === "provider" ? parsed.data.entityType : null,
  });
  if (userError) {
    console.error("Could not save the signup user record.", userError);
    await cleanupIncompleteAccount(data.user.id, removeUser);
    return NextResponse.json({ error: "signup_failed" }, { status: 500 });
  }

  const roleName = parsed.data.accountType === "buyer" ? "client" : "professional";
  const { data: role, error: roleError } = await admin.from("roles").select("id").eq("name", roleName).maybeSingle();
  if (roleError || !role) {
    console.error("Could not find the signup role.", roleError ?? new Error(`Missing role: ${roleName}`));
    await cleanupIncompleteAccount(data.user.id, removeUser);
    return NextResponse.json({ error: "signup_failed" }, { status: 500 });
  }
  const { error: userRoleError } = await admin.from("user_roles").insert({ user_id: data.user.id, role_id: role.id });
  if (userRoleError) {
    console.error("Could not assign the signup role.", userRoleError);
    await cleanupIncompleteAccount(data.user.id, removeUser);
    return NextResponse.json({ error: "signup_failed" }, { status: 500 });
  }

  if (parsed.data.accountType === "provider") {
    const { error: statusError } = await admin.from("professional_status").insert({ user_id: data.user.id });
    if (statusError) {
      console.error("Could not create provider review status.", statusError);
      await cleanupIncompleteAccount(data.user.id, removeUser);
      return NextResponse.json({ error: "signup_failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, needsEmailVerification: !data.session });
}

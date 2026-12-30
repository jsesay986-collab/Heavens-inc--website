import { NextResponse } from "next/server";
import { z } from "zod";
import { getCompanyAccess } from "@/lib/management/access";

const grantSchema = z.object({
  staffUserId: z.string().uuid(),
  profileUserId: z.string().uuid(),
  canViewContact: z.boolean(),
});

const revokeSchema = z.object({
  staffUserId: z.string().uuid(),
  profileUserId: z.string().uuid(),
});

async function getManagerAccess() {
  const access = await getCompanyAccess();
  if (access.status !== "ready") return access;
  if (access.accessLevel !== "manager") return { status: "unauthenticated" as const };
  return access;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const parsed = grantSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_fields" }, { status: 400 });

  const access = await getManagerAccess();
  if (access.status === "unauthenticated") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (access.status === "unconfigured") return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (access.status === "error") return NextResponse.json({ error: "access_check_failed" }, { status: 500 });

  const [staffResult, profileResult] = await Promise.all([
    access.admin.from("company_staff_members").select("user_id").eq("user_id", parsed.data.staffUserId).eq("role", "staff").eq("status", "active").maybeSingle(),
    access.admin.from("users").select("id").eq("id", parsed.data.profileUserId).maybeSingle(),
  ]);
  const lookupError = staffResult.error ?? profileResult.error;
  if (lookupError) {
    console.error("Could not verify staff profile access targets.", lookupError);
    return NextResponse.json({ error: "access_check_failed" }, { status: 500 });
  }
  if (!staffResult.data || !profileResult.data) return NextResponse.json({ error: "target_not_found" }, { status: 404 });

  const { error } = await access.admin.from("staff_profile_access").upsert({
    staff_user_id: parsed.data.staffUserId,
    profile_user_id: parsed.data.profileUserId,
    can_view_contact: parsed.data.canViewContact,
    granted_by: access.user.id,
  });
  if (error) {
    console.error("Could not grant staff profile access.", error);
    return NextResponse.json({ error: "grant_failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const parsed = revokeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_fields" }, { status: 400 });

  const access = await getManagerAccess();
  if (access.status === "unauthenticated") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (access.status === "unconfigured") return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (access.status === "error") return NextResponse.json({ error: "access_check_failed" }, { status: 500 });

  const { data, error } = await access.admin
    .from("staff_profile_access")
    .delete()
    .eq("staff_user_id", parsed.data.staffUserId)
    .eq("profile_user_id", parsed.data.profileUserId)
    .select("staff_user_id")
    .maybeSingle();
  if (error) {
    console.error("Could not revoke staff profile access.", error);
    return NextResponse.json({ error: "revoke_failed" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "grant_not_found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

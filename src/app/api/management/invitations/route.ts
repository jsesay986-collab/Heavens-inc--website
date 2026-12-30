import { NextResponse } from "next/server";
import { z } from "zod";
import { getCompanyAccess } from "@/lib/management/access";

const invitationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  role: z.enum(["manager", "staff"]),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const parsed = invitationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_fields" }, { status: 400 });

  const access = await getCompanyAccess();
  if (access.status === "unauthenticated") return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (access.status === "unconfigured") return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (access.status === "error") return NextResponse.json({ error: "access_check_failed" }, { status: 500 });
  if (access.accessLevel !== "manager") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (parsed.data.role === "manager" && !access.isSuperAdmin) {
    return NextResponse.json({ error: "manager_invite_forbidden" }, { status: 403 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const email = parsed.data.email.toLowerCase();
  const now = new Date().toISOString();
  const { error: expireError } = await access.admin
    .from("company_staff_invitations")
    .update({ status: "expired" })
    .eq("email", email)
    .eq("status", "pending")
    .lt("expires_at", now);
  if (expireError) {
    console.error("Could not expire an old company invitation.", expireError);
    return NextResponse.json({ error: "invitation_failed" }, { status: 500 });
  }

  const { data: invitation, error: insertError } = await access.admin
    .from("company_staff_invitations")
    .insert({
      email,
      role: parsed.data.role,
      invited_by: access.user.id,
    })
    .select("id")
    .single();
  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json({ error: "invitation_pending" }, { status: 409 });
    }
    console.error("Could not record a company invitation.", insertError);
    return NextResponse.json({ error: "invitation_failed" }, { status: 500 });
  }

  const { data: invitedUser, error: inviteError } = await access.admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${siteUrl}/auth/callback`,
    data: {
      company_staff_invitation_id: invitation.id,
      company_staff_display_name: parsed.data.name,
    },
  });
  if (inviteError || !invitedUser.user) {
    if (inviteError) console.error("Could not send a company staff invitation.", inviteError);
    const { error: statusError } = await access.admin
      .from("company_staff_invitations")
      .update({ status: "failed" })
      .eq("id", invitation.id)
      .eq("status", "pending");
    if (statusError) console.error("Could not mark a failed company invitation.", statusError);
    return NextResponse.json({ error: "invitation_failed" }, { status: 400 });
  }

  const { error: linkError } = await access.admin
    .from("company_staff_invitations")
    .update({ auth_user_id: invitedUser.user.id })
    .eq("id", invitation.id)
    .eq("status", "pending");
  if (linkError) {
    console.error("Could not link the Auth user to the company invitation.", linkError);
    return NextResponse.json({ error: "invitation_recording_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

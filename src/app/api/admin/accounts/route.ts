import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminWorkspaceAccess } from "@/lib/admin/access";

const updateSchema = z.object({
  userId: z.string().uuid(),
  status: z.enum(["active", "suspended"]),
});

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_fields" }, { status: 400 });

  const access = await getAdminWorkspaceAccess();
  if (access.status === "unauthenticated") return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (access.status === "forbidden") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (access.status === "unconfigured") return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (access.status === "error") return NextResponse.json({ error: "access_check_failed" }, { status: 500 });
  if (parsed.data.userId === access.user.id) {
    return NextResponse.json({ error: "cannot_change_own_access" }, { status: 409 });
  }

  const [targetResult, assignmentsResult, superAdminResult] = await Promise.all([
    access.admin.auth.admin.getUserById(parsed.data.userId),
    access.admin.from("user_roles").select("role_id").eq("user_id", parsed.data.userId),
    access.admin.from("super_admins").select("user_id").eq("user_id", parsed.data.userId).maybeSingle(),
  ]);
  const lookupError = targetResult.error ?? assignmentsResult.error ?? superAdminResult.error;
  if (lookupError) {
    console.error("Could not verify the account moderation target.", lookupError);
    return NextResponse.json({ error: "account_check_failed" }, { status: 500 });
  }
  if (!targetResult.data.user) return NextResponse.json({ error: "account_not_found" }, { status: 404 });

  const roleIds = (assignmentsResult.data ?? []).map(({ role_id }) => role_id);
  const targetRolesResult = roleIds.length
    ? await access.admin.from("roles").select("name").in("id", roleIds)
    : null;
  if (targetRolesResult?.error) {
    console.error("Could not verify the target account role.", targetRolesResult.error);
    return NextResponse.json({ error: "account_check_failed" }, { status: 500 });
  }
  const targetIsAdmin =
    Boolean(superAdminResult.data) || (targetRolesResult?.data ?? []).some(({ name }) => name === "admin");
  if (targetIsAdmin) return NextResponse.json({ error: "admin_account_protected" }, { status: 403 });

  const { error } = await access.admin.auth.admin.updateUserById(parsed.data.userId, {
    ban_duration: parsed.data.status === "suspended" ? "876000h" : "none",
  });
  if (error) {
    console.error("Could not update the account access status.", error);
    return NextResponse.json({ error: "account_update_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

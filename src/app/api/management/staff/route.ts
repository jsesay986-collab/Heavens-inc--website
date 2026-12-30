import { NextResponse } from "next/server";
import { z } from "zod";
import { getCompanyAccess } from "@/lib/management/access";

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

  const access = await getCompanyAccess();
  if (access.status === "unauthenticated") return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (access.status === "unconfigured") return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (access.status === "error") return NextResponse.json({ error: "access_check_failed" }, { status: 500 });
  if (access.accessLevel !== "manager") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (parsed.data.userId === access.user.id) return NextResponse.json({ error: "cannot_change_own_access" }, { status: 409 });

  const [memberResult, superAdminResult] = await Promise.all([
    access.admin.from("company_staff_members").select("role").eq("user_id", parsed.data.userId).maybeSingle(),
    access.admin.from("super_admins").select("user_id").eq("user_id", parsed.data.userId).maybeSingle(),
  ]);
  const queryError = memberResult.error ?? superAdminResult.error;
  if (queryError) {
    console.error("Could not verify the company staff member.", queryError);
    return NextResponse.json({ error: "access_check_failed" }, { status: 500 });
  }
  if (!memberResult.data) return NextResponse.json({ error: "staff_not_found" }, { status: 404 });
  if (superAdminResult.data) return NextResponse.json({ error: "super_admin_protected" }, { status: 403 });
  if (memberResult.data.role === "manager" && !access.isSuperAdmin) {
    return NextResponse.json({ error: "manager_access_forbidden" }, { status: 403 });
  }

  const { data, error } = await access.admin
    .from("company_staff_members")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("user_id", parsed.data.userId)
    .select("user_id")
    .maybeSingle();
  if (error) {
    console.error("Could not update company staff access.", error);
    return NextResponse.json({ error: "staff_update_failed" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "staff_not_found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isConfiguredBootstrapAdmin } from "../../src/lib/admin/bootstrap";
import { isMissingStaffManagementSchemaError } from "../../src/lib/management/schema-status";

const adminAccess = readFileSync(
  new URL("../../src/lib/admin/access.ts", import.meta.url),
  "utf8",
);
const adminDashboard = readFileSync(
  new URL("../../src/app/dashboard/admin/page.tsx", import.meta.url),
  "utf8",
);
const moderationRoute = readFileSync(
  new URL("../../src/app/api/admin/accounts/route.ts", import.meta.url),
  "utf8",
);
const bootstrapRoute = readFileSync(
  new URL("../../src/app/api/admin/bootstrap/route.ts", import.meta.url),
  "utf8",
);
const adminDashboardActions = readFileSync(
  new URL("../../src/app/dashboard/admin/page.tsx", import.meta.url),
  "utf8",
);

describe("admin account workspace boundaries", () => {
  it("allows only platform admins into the admin workspace", () => {
    expect(adminAccess).toMatch(/!roles\.includes\("admin"\) && !roles\.includes\("super_admin"\)/);
    expect(adminDashboard).toContain('access.status === "forbidden") redirect("/dashboard")');
  });

  it("prevents self-suspension and protects administrator accounts from moderation", () => {
    expect(moderationRoute).toContain('parsed.data.userId === access.user.id');
    expect(moderationRoute).toContain('name === "admin"');
    expect(moderationRoute).toContain("Boolean(superAdminResult.data)");
    expect(moderationRoute).toContain('ban_duration: parsed.data.status === "suspended" ? "876000h" : "none"');
  });

  it("restricts one-time first-admin activation to the verified configured email", () => {
    expect(bootstrapRoute).toContain("isConfiguredBootstrapAdmin(user.email)");
    expect(bootstrapRoute).toContain("if (!user.email_confirmed_at)");
    expect(bootstrapRoute).toContain('if (existingAdmins.length > 0)');
    expect(adminDashboardActions).toContain("<ManagementActions");
    expect(adminDashboardActions).toContain("result.data.invitations.map");
  });

  it("matches the bootstrap email without case sensitivity and rejects other addresses", () => {
    const previousValue = process.env.HEAVENS_ADMIN_EMAIL;
    process.env.HEAVENS_ADMIN_EMAIL = "owner@example.com";
    try {
      expect(isConfiguredBootstrapAdmin(" Owner@Example.com ")).toBe(true);
      expect(isConfiguredBootstrapAdmin("someone@example.com")).toBe(false);
    } finally {
      if (previousValue === undefined) delete process.env.HEAVENS_ADMIN_EMAIL;
      else process.env.HEAVENS_ADMIN_EMAIL = previousValue;
    }
  });

  it("recognizes only missing staff tables as an unconfigured staff-tools state", () => {
    expect(isMissingStaffManagementSchemaError({
      code: "PGRST205",
      message: "Could not find table public.company_staff_members in schema cache",
    })).toBe(true);
    expect(isMissingStaffManagementSchemaError({
      code: "PGRST205",
      message: "Could not find table public.users in schema cache",
    })).toBe(false);
    expect(isMissingStaffManagementSchemaError({
      code: "42501",
      message: "permission denied",
    })).toBe(false);
  });
});

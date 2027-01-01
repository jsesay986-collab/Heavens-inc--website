import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const staffMigration = readFileSync(
  new URL("../../supabase/migrations/20261229223000_company_staff_management.sql", import.meta.url),
  "utf8",
);
const invitationRoute = readFileSync(
  new URL("../../src/app/api/management/invitations/route.ts", import.meta.url),
  "utf8",
);
const profileAccessRoute = readFileSync(
  new URL("../../src/app/api/management/profile-access/route.ts", import.meta.url),
  "utf8",
);
const staffRoute = readFileSync(
  new URL("../../src/app/api/management/staff/route.ts", import.meta.url),
  "utf8",
);
const managementActions = readFileSync(
  new URL("../../src/components/management-actions.tsx", import.meta.url),
  "utf8",
);
const siteHeader = readFileSync(
  new URL("../../src/components/site-header.tsx", import.meta.url),
  "utf8",
);
const siteFooter = readFileSync(
  new URL("../../src/components/site-footer.tsx", import.meta.url),
  "utf8",
);
const updatePasswordPage = readFileSync(
  new URL("../../src/app/auth/update-password/page.tsx", import.meta.url),
  "utf8",
);
const resetPasswordPage = readFileSync(
  new URL("../../src/app/auth/reset/page.tsx", import.meta.url),
  "utf8",
);
const resetPasswordRoute = readFileSync(
  new URL("../../src/app/api/auth/reset/route.ts", import.meta.url),
  "utf8",
);
const staffWorkspace = readFileSync(
  new URL("../../src/lib/management/workspace.ts", import.meta.url),
  "utf8",
);
const callbackRoute = readFileSync(
  new URL("../../src/app/auth/callback/route.ts", import.meta.url),
  "utf8",
);
const companyAccess = readFileSync(
  new URL("../../src/lib/management/access.ts", import.meta.url),
  "utf8",
);

describe("company staff access boundaries", () => {
  it("keeps staff and access grants private and read-only to authenticated users", () => {
    for (const table of ["company_staff_members", "company_staff_invitations", "staff_profile_access"]) {
      expect(staffMigration).toMatch(new RegExp(`alter table public\\.${table} enable row level security`, "i"));
      expect(staffMigration).toMatch(new RegExp(`revoke all on public\\.${table} from anon, authenticated`, "i"));
      expect(staffMigration).not.toMatch(
        new RegExp(`create policy\\s+"[^"]+"\\s+on public\\.${table}\\s+for\\s+(insert|update|delete)`, "i"),
      );
    }
  });

  it("accepts only a live invitation for the current authenticated email", () => {
    const acceptanceFunction = staffMigration.match(
      /create or replace function public\.accept_company_staff_invitation[\s\S]*?\$\$;/i,
    )?.[0];
    expect(acceptanceFunction).toMatch(/invitation\.status <> 'pending'/i);
    expect(acceptanceFunction).toMatch(/invitation\.expires_at <= now\(\)/i);
    expect(acceptanceFunction).toMatch(/lower\(invitation\.email\) <> current_email/i);
    expect(acceptanceFunction).toMatch(/invitation\.role/i);
  });

  it("allows only super-admins to invite managers and routes invitation mail through the callback", () => {
    expect(invitationRoute).toMatch(/parsed\.data\.role === "manager" && !access\.isSuperAdmin/);
    expect(invitationRoute).toMatch(/inviteUserByEmail/);
    expect(invitationRoute).toMatch(/company_staff_invitation_id/);
    expect(invitationRoute).toMatch(/redirectTo: `\$\{siteUrl\}\/auth\/callback`/);
    expect(callbackRoute).toMatch(/accept_company_staff_invitation/);
  });

  it("limits profile grants to managers and assigned staff profiles", () => {
    expect(profileAccessRoute).toMatch(/access\.accessLevel !== "manager"/);
    expect(profileAccessRoute).toMatch(/role", "staff"/);
    expect(staffWorkspace).toMatch(/\.eq\("staff_user_id", staffUserId\)/);
    expect(staffWorkspace).toMatch(/grant\?\.can_view_contact \? account\.email : null/);
    expect(staffWorkspace).toMatch(/grant\?\.can_view_contact \? account\.phone : null/);
  });

  it("protects manager access changes and assigns profiles only to active staff", () => {
    expect(staffRoute).toMatch(/parsed\.data\.userId === access\.user\.id/);
    expect(staffRoute).toMatch(/if \(superAdminResult\.data\)/);
    expect(staffRoute).toMatch(/memberResult\.data\.role === "manager" && !access\.isSuperAdmin/);
    expect(staffRoute).toMatch(/status: parsed\.data\.status/);
    expect(managementActions).toMatch(/member\.role === "staff" && member\.status === "active"/);
    expect(managementActions).toMatch(/updateStaffStatus\(member\.id, member\.status === "active" \? "suspended" : "active"\)/);
  });

  it("keeps the admin entry in the footer and routes invited staff to password setup", () => {
    expect(siteHeader).not.toContain('href="/admin"');
    expect(siteFooter).toContain('<Link href="/admin"');
    expect(callbackRoute).toMatch(/\/auth\/update-password/);
    expect(updatePasswordPage).toContain('name="confirmPassword"');
    expect(updatePasswordPage).toContain('name="password"');
  });

  it("shows a friendly message when password reset is not configured", () => {
    expect(resetPasswordPage).toContain('response.status === 503');
    expect(resetPasswordPage).toContain('t("resetNotConfigured")');
    expect(resetPasswordPage).not.toContain("result.error");
  });

  it("exchanges reset email codes before opening the password setup page", () => {
    expect(resetPasswordRoute).toMatch(/new URL\("\/auth\/callback"/);
    expect(resetPasswordRoute).toMatch(/searchParams\.set\("next", "update-password"\)/);
    expect(resetPasswordRoute).toMatch(/resetPasswordForEmail/);
    expect(callbackRoute).toMatch(/searchParams\.get\("next"\) === "update-password"/);
    expect(callbackRoute).toMatch(/exchangeCodeForSession\(code\)/);
  });

  it("treats a missing company login session as unauthenticated", () => {
    expect(companyAccess).toMatch(/authError\.name === "AuthSessionMissingError"/);
    expect(companyAccess).toMatch(/access\.status === "unauthenticated"\) redirect\("\/login"\)/);
  });
});

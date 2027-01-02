import { describe, expect, it } from "vitest";
import { getDashboardRoute } from "../../src/lib/auth/dashboard-route";
import { isAccountSuspended } from "../../src/lib/auth/account-status";

describe("role-based dashboard routing", () => {
  it("routes admins to their private workspace and regular accounts to their own dashboard", () => {
    expect(getDashboardRoute(["admin"])).toBe("/dashboard/admin");
    expect(getDashboardRoute(["super_admin"])).toBe("/dashboard/admin");
    expect(getDashboardRoute(["professional"])).toBe("/dashboard/provider");
    expect(getDashboardRoute(["client"])).toBe("/dashboard/buyer");
    expect(getDashboardRoute(["company_staff"])).toBe("/dashboard/staff");
  });

  it("treats only an unexpired auth ban as a suspended account", () => {
    const now = Date.parse("2027-01-02T00:00:00.000Z");
    expect(isAccountSuspended("2027-01-03T00:00:00.000Z", now)).toBe(true);
    expect(isAccountSuspended("2027-01-01T00:00:00.000Z", now)).toBe(false);
    expect(isAccountSuspended(undefined, now)).toBe(false);
  });
});

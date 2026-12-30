import { describe, expect, it } from "vitest";
import { isConfirmedSignedInUser } from "../../src/lib/admin/auth-filter";

describe("admin account visibility", () => {
  it("includes only email-confirmed users who have signed in", () => {
    const users = [
      { id: "active", email_confirmed_at: "2026-12-01T10:00:00Z", last_sign_in_at: "2026-12-02T10:00:00Z" },
      { id: "pending", email_confirmed_at: null, last_sign_in_at: null },
      { id: "confirmed-only", email_confirmed_at: "2026-12-01T10:00:00Z", last_sign_in_at: null },
      { id: "signed-in-only", email_confirmed_at: null, last_sign_in_at: "2026-12-02T10:00:00Z" },
    ];

    expect(users.filter(isConfirmedSignedInUser).map(({ id }) => id)).toEqual(["active"]);
  });
});

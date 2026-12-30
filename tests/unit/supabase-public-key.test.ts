import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabasePublicKey } from "../../src/lib/supabase/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getSupabasePublicKey", () => {
  it("prefers the anon key when both public key variables are configured", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", " anon-key ");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "publishable-key");

    expect(getSupabasePublicKey()).toBe("anon-key");
  });

  it("falls back to the publishable key when the anon key is empty", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", " publishable-key ");

    expect(getSupabasePublicKey()).toBe("publishable-key");
  });

  it("returns null when neither public key is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");

    expect(getSupabasePublicKey()).toBeNull();
  });
});

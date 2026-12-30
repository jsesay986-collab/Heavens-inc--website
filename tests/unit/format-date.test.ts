import { describe, expect, it } from "vitest";
import { formatDate } from "../../src/lib/format-date";

describe("formatDate", () => {
  it("formats the same UTC date consistently in English and French", () => {
    expect(formatDate("2026-01-01T00:30:00.000Z", "en")).toBe("Jan 1, 2026");
    expect(formatDate("2026-01-01T00:30:00.000Z", "fr")).toBe("1 janv. 2026");
  });

  it("includes time only when requested", () => {
    expect(formatDate("2026-01-01T00:30:00.000Z", "en", true)).toBe("Jan 1, 2026, 12:30 AM");
  });
});

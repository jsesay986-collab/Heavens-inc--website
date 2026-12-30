import { describe, expect, it } from "vitest";
import {
  defaultLocale,
  getLocaleDirection,
  getMessagesLocale,
  locales,
  resolveLocale,
} from "../../i18n/config";

describe("locale configuration", () => {
  it("starts in English and includes French", () => {
    expect(defaultLocale).toBe("en");
    expect(locales).toContain("fr");
  });

  it("keeps future locales in their document language while using English messages until translated", () => {
    expect(resolveLocale("ar")).toBe("ar");
    expect(getLocaleDirection("ar")).toBe("rtl");
    expect(getMessagesLocale("ar")).toBe("en");
    expect(resolveLocale("zh")).toBe("zh");
    expect(getLocaleDirection("zh")).toBe("ltr");
  });

  it("falls back to English for unsupported locale values", () => {
    expect(resolveLocale("xx")).toBe(defaultLocale);
    expect(getMessagesLocale("fr")).toBe("fr");
  });
});

import { describe, expect, it } from "vitest";
import sitemap from "../../src/app/sitemap";
import robots from "../../src/app/robots";

describe("public SEO routes", () => {
  it("includes only the implemented public routes in the sitemap", () => {
    const urls = sitemap().map(({ url }) => new URL(url).pathname);
    expect(urls).toContain("/");
    expect(urls).toContain("/jobs");
    expect(urls).toContain("/how-it-works");
    expect(urls).toContain("/post-job");
    expect(urls).toContain("/work/architecture");
    expect(urls).not.toContain("/dashboard");
    expect(urls).not.toContain("/login");
  });

  it("disallows private and account routes from crawlers", () => {
    const rules = robots().rules;
    expect(Array.isArray(rules)).toBe(false);
    if (Array.isArray(rules)) return;
    expect(rules.disallow).toContain("/dashboard");
    expect(rules.disallow).toContain("/admin");
    expect(rules.disallow).toContain("/design-review/");
    expect(rules.disallow).toContain("/post-job/success");
  });
});

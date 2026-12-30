import type { MetadataRoute } from "next";
import { company } from "../../content/company";

export default function robots(): MetadataRoute.Robots {
  const siteOrigin = new URL(company.siteUrl).origin;
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api/",
        "/auth",
        "/dashboard",
        "/design-review/",
        "/login",
        "/post-job/success",
        "/register",
        "/registration-success",
        "/requirements/new",
        "/signup",
      ],
    },
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}

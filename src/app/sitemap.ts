import type { MetadataRoute } from "next";

const publicRoutes = [
  "/",
  "/about",
  "/blog",
  "/contact",
  "/contractors",
  "/designers",
  "/help",
  "/how-it-works",
  "/jobs",
  "/post-job",
  "/work/architecture",
  "/work/interior",
  "/work/landscape",
  "/work/steel-structure",
  "/work/curtain-wall",
  "/work/construction",
  "/work/electrical",
  "/work/plumbing",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com").origin;
  return publicRoutes.map((path) => ({
    url: path === "/" ? siteOrigin : `${siteOrigin}${path}`,
  }));
}

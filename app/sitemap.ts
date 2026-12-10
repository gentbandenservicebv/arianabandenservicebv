import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { TIRES_CATALOG } from "@/lib/tires";
import { DEFAULT_BRANDS } from "@/lib/brands";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/tires`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/used-tires`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/brands`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/cookies`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/shipping-returns`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  let tireRoutes: MetadataRoute.Sitemap = [];
  let brandRoutes: MetadataRoute.Sitemap = [];

  try {
    const [dbTires, dbBrands] = await Promise.all([
      prisma.tire.findMany({
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.brand.findMany({
        select: { name: true, updatedAt: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    tireRoutes =
      dbTires.length > 0
        ? dbTires.map((t) => ({
            url: `${siteUrl}/tires/${t.id}`,
            lastModified: t.updatedAt,
            changeFrequency: "weekly" as const,
            priority: 0.75,
          }))
        : TIRES_CATALOG.map((t) => ({
            url: `${siteUrl}/tires/${t.id}`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.75,
          }));

    brandRoutes = (dbBrands.length > 0 ? dbBrands : DEFAULT_BRANDS).map((b) => ({
      url: `${siteUrl}/tires?brand=${encodeURIComponent(b.name)}`,
      lastModified: "updatedAt" in b ? b.updatedAt : now,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    }));
  } catch {
    tireRoutes = TIRES_CATALOG.map((t) => ({
      url: `${siteUrl}/tires/${t.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    }));
    brandRoutes = DEFAULT_BRANDS.map((b) => ({
      url: `${siteUrl}/tires?brand=${encodeURIComponent(b.name)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    }));
  }

  return [...staticRoutes, ...brandRoutes, ...tireRoutes];
}

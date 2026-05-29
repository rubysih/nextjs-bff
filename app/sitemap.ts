import type { MetadataRoute } from "next";
import { getSeed } from "@/mocks/data/seed";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPaths: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
  ];

  const productPaths: MetadataRoute.Sitemap = getSeed().products.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: "daily",
    priority: 0.6,
  }));

  return [...staticPaths, ...productPaths];
}

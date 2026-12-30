import type { MetadataRoute } from "next";
import { cars } from "@/lib/cars";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/inventory`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/book`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...cars.map((c) => ({
      url: `${site.url}/inventory/${c.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

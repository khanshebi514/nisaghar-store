import type { MetadataRoute } from "next";
import { brand, categories } from "@/lib/brand";
import { products } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = brand.siteUrl;
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "weekly", priority: 0.9 },
    ...categories.map((c) => ({
      url: `${base}/category/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${base}/product/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: p.images.slice(0, 1),
    })),
  ];
}

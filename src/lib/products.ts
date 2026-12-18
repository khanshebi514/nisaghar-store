import data from "@/data/products.json";

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  rating: number | null;
  reviews: number | null;
  lovedBy: number | null;
  images: string[];
  markazUrl: string;
}

export const products = data as Product[];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function productsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.categorySlug === categorySlug);
}

/** Evidence score from real rating / reviews / loved-by signals (never invented). */
export function evidenceScore(p: Product): number {
  let score = 0;
  if (p.lovedBy) score += Math.log10(p.lovedBy + 1) * 10;
  if (p.rating) score += p.rating * 6;
  if (p.reviews) score += Math.min(p.reviews, 50) * 0.4;
  return score;
}

export const featuredProducts = [...products]
  .sort((a, b) => evidenceScore(b) - evidenceScore(a))
  .slice(0, 8);

export function relatedProducts(product: Product, count = 4): Product[] {
  return productsByCategory(product.categorySlug)
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => evidenceScore(b) - evidenceScore(a))
    .slice(0, count);
}

export function formatPrice(value: number): string {
  return `Rs ${value.toLocaleString("en-PK")}`;
}

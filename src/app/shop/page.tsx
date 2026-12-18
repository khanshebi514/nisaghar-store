import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import ShopClient from "@/components/ShopClient";

export const metadata: Metadata = {
  title: "All Products — Skin Care, Kids & Home Decor",
  description: `Browse all 75 ${brand.name} products: women skin care, kids essentials and home decoration. Cash on delivery across Pakistan, 3-5 day delivery, 7-day returns.`,
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return (
    <div className="container section">
      <h1>All Products</h1>
      <ShopClient initialQuery={q ?? ""} />
    </div>
  );
}

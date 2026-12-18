import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand, categories } from "@/lib/brand";
import { productsByCategory } from "@/lib/products";
import ShopClient from "@/components/ShopClient";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: `${category.name} in Pakistan — Cash on Delivery`,
    description: `${category.blurb} Shop ${productsByCategory(slug).length} ${category.name.toLowerCase()} products at ${brand.name} with cash on delivery, 3-5 day delivery and 7-day returns.`,
    alternates: { canonical: `/category/${slug}` },
    openGraph: {
      title: `${category.name} | ${brand.name}`,
      description: category.blurb,
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  return (
    <div className="container section">
      <h1>{category.emoji} {category.navLabel}</h1>
      <p className="section-sub">{category.blurb}</p>
      <ShopClient initialCategory={slug} />
    </div>
  );
}

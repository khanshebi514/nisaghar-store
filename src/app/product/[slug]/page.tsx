import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/lib/brand";
import { formatPrice, getProduct, products, relatedProducts } from "@/lib/products";
import Gallery from "@/components/Gallery";
import ProductActions from "@/components/ProductActions";
import ProductCard, { RatingLine } from "@/components/ProductCard";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const description = `Buy ${product.name} online in Pakistan for ${formatPrice(product.price)} with cash on delivery. Delivery in 3-5 days (Rs ${brand.deliveryFee} delivery + cash handling), 7-day easy returns at ${brand.name}.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} — ${formatPrice(product.price)} | ${brand.name}`,
      description,
      images: [{ url: product.images[0], alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const related = relatedProducts(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    category: product.category,
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      url: `${brand.siteUrl}/product/${product.slug}`,
      priceCurrency: brand.currency,
      price: product.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(product.rating && product.reviews
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviews,
          },
        }
      : {}),
  };

  return (
    <div className="container section">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href={`/category/${product.categorySlug}`}>← Back to {product.category}</Link>
      </nav>

      <div className="product-layout">
        <Gallery images={product.images} name={product.name} />
        <section aria-labelledby="product-title">
          <h1 id="product-title">{product.name}</h1>
          <RatingLine product={product} />
          <p className="price price-large">{formatPrice(product.price)}</p>
          <p className="door-total">
            Delivery Rs {brand.deliveryFee} · Pay at your door: <strong>{formatPrice(product.price + brand.deliveryFee)}</strong>
          </p>

          <ProductActions slug={product.slug} name={product.name} />

          <ul className="delivery-notes">
            <li>💵 Cash on Delivery — pay when your parcel arrives</li>
            <li>🚚 Delivery in 3–5 days · ↩️ 7-day easy return</li>
            <li>📞 We will call you to confirm your order</li>
            <li>🔍 Tap the photo to zoom</li>
          </ul>
        </section>
      </div>

      <section className="section" aria-labelledby="related-heading">
        <h2 id="related-heading">More Like This</h2>
        <div className="product-grid">
          {related.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { brand, categories } from "@/lib/brand";
import { featuredProducts, products, productsByCategory } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export default function HomePage() {
  const topRated = [...products]
    .filter((p) => p.rating !== null)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, 8);
  return (
    <>
      <section className="hero">
        <div className="container hero-simple">
          <h1>{brand.tagline}</h1>
          <p>Skin care for you, essentials for your children, and beautiful things for your home.</p>
          <Link href="/shop" className="btn btn-primary btn-large">Shop Now</Link>
        </div>
      </section>

      <section className="container section" aria-labelledby="categories-heading">
        <h2 id="categories-heading">What are you looking for?</h2>
        <div className="category-grid">
          {categories.map((c) => {
            const items = productsByCategory(c.slug);
            return (
              <Link key={c.slug} href={`/category/${c.slug}`} className="category-card" aria-label={`Shop ${c.navLabel}`}>
                <Image src={items[1]?.images[0] ?? items[0].images[0]} alt="" width={640} height={420} />
                <span className="category-tile-label">{c.emoji} {c.navLabel}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container section" aria-labelledby="best-heading">
        <div className="section-head">
          <h2 id="best-heading">Best Selling</h2>
          <Link href="/shop" className="view-all">See All Products →</Link>
        </div>
        <div className="product-grid">
          {featuredProducts.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <section className="container section" aria-labelledby="rated-heading">
        <div className="section-head">
          <h2 id="rated-heading">Top Rated</h2>
          <Link href="/shop" className="view-all">See All Products →</Link>
        </div>
        <div className="product-grid">
          {topRated.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <section className="trust-strip" aria-label="Delivery and returns">
        <div className="container trust-simple">
          <span>💵 <strong>Cash on Delivery</strong></span>
          <span>🚚 <strong>3–5 Days Delivery</strong></span>
          <span>↩️ <strong>7-Day Easy Return</strong></span>
        </div>
      </section>
    </>
  );
}

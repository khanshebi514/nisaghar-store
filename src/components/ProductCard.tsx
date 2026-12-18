"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";

export function RatingLine({ product }: { product: Product }) {
  if (!product.rating && !product.lovedBy) return null;
  return (
    <p className="rating-line">
      {product.rating !== null && (
        <span>★ {product.rating.toFixed(1)}{product.reviews ? ` (${product.reviews})` : ""}</span>
      )}
      {product.lovedBy !== null && <span>♥ Loved by {product.lovedBy.toLocaleString()}+</span>}
    </p>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const { add, openCart } = useCart();
  return (
    <article className="product-card">
      <Link href={`/product/${product.slug}`} className="card-image" aria-label={product.name}>
        <Image
          src={product.images[0]}
          alt={product.name}
          width={600}
          height={600}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      </Link>
      <div className="card-body">
        <h3><Link href={`/product/${product.slug}`}>{product.name}</Link></h3>
        <RatingLine product={product} />
        <p className="price">{formatPrice(product.price)}</p>
        <button
          className="btn btn-primary btn-block"
          onClick={() => { add(product.slug); openCart(); }}
          aria-label={`Add ${product.name} to cart`}
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}

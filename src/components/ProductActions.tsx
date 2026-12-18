"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";

export default function ProductActions({ slug, name }: { slug: string; name: string }) {
  const { add, openCart } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="product-actions">
      <div className="qty-picker" aria-label="Quantity">
        <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
        <span aria-live="polite">{quantity}</span>
        <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))}>+</button>
      </div>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => { add(slug, quantity); openCart(); }}
        aria-label={`Add ${name} to cart`}
      >
        Add to Cart
      </button>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => { add(slug, quantity); router.push("/checkout"); }}
        aria-label={`Buy ${name} now, cash on delivery`}
      >
        Buy Now
      </button>
    </div>
  );
}

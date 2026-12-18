"use client";

import Link from "next/link";
import { CartLines, CartTotals, useCart } from "@/components/CartProvider";

export default function CartPage() {
  const { lines } = useCart();
  return (
    <div className="container section narrow">
      <h1>Your Cart</h1>
      <CartLines />
      {lines.length > 0 && (
        <>
          <CartTotals />
          <Link href="/checkout" className="btn btn-primary btn-block btn-large">
            Order Now — Cash on Delivery
          </Link>
          <Link href="/shop" className="btn btn-ghost btn-block">Continue Shopping</Link>
        </>
      )}
    </div>
  );
}

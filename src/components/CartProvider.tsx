"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { brand } from "@/lib/brand";
import { formatPrice, getProduct, type Product } from "@/lib/products";
import { CART_KEY } from "@/lib/orders";

export interface CartLine {
  slug: string;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (slug: string, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  isOpen: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

export default function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setLines(JSON.parse(raw) as CartLine[]);
    } catch { /* ignore corrupt cart */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  const add = useCallback((slug: string, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.slug === slug);
      if (existing) {
        return prev.map((l) => (l.slug === slug ? { ...l, quantity: l.quantity + quantity } : l));
      }
      return [...prev, { slug, quantity }];
    });
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.slug !== slug)
        : prev.map((l) => (l.slug === slug ? { ...l, quantity } : l)),
    );
  }, []);

  const remove = useCallback((slug: string) => {
    setLines((prev) => prev.filter((l) => l.slug !== slug));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const { count, subtotal } = useMemo(() => {
    let c = 0, s = 0;
    for (const line of lines) {
      const product = getProduct(line.slug);
      if (product) { c += line.quantity; s += product.price * line.quantity; }
    }
    return { count: c, subtotal: s };
  }, [lines]);

  const value: CartContextValue = {
    lines, count, subtotal, add, setQuantity, remove, clear,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    isOpen,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {isOpen && (
        <div className="drawer-overlay" onClick={() => setIsOpen(false)}>
          <aside
            className="cart-drawer"
            role="dialog"
            aria-label="Shopping cart"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head">
              <h2>Your Cart ({count})</h2>
              <button className="icon-btn" aria-label="Close cart" onClick={() => setIsOpen(false)}>✕</button>
            </div>
            <CartLines />
            {lines.length > 0 && (
              <div className="drawer-foot">
                <CartTotals />
                <Link href="/checkout" className="btn btn-primary btn-block" onClick={() => setIsOpen(false)}>
                  Order Now — Cash on Delivery
                </Link>
                <Link href="/cart" className="btn btn-ghost btn-block" onClick={() => setIsOpen(false)}>
                  View Cart
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function CartLines() {
  const { lines, setQuantity, remove } = useCart();
  if (lines.length === 0) {
    return (
      <div className="empty-state">
        <p>Your cart is empty.</p><p>Add a product you like.</p>
        <Link href="/shop" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }
  return (
    <ul className="cart-lines">
      {lines.map((line) => {
        const product = getProduct(line.slug) as Product | undefined;
        if (!product) return null;
        return (
          <li key={line.slug} className="cart-line">
            <Image src={product.images[0]} alt={product.name} width={72} height={72} className="cart-thumb" />
            <div className="cart-line-info">
              <Link href={`/product/${product.slug}`}>{product.name}</Link>
              <span className="price">{formatPrice(product.price)}</span>
              <div className="qty-row">
                <button aria-label={`Decrease quantity of ${product.name}`} onClick={() => setQuantity(line.slug, line.quantity - 1)}>−</button>
                <span aria-label="Quantity">{line.quantity}</span>
                <button aria-label={`Increase quantity of ${product.name}`} onClick={() => setQuantity(line.slug, line.quantity + 1)}>+</button>
                <button className="remove-btn" onClick={() => remove(line.slug)}>Remove</button>
              </div>
            </div>
            <strong>{formatPrice(product.price * line.quantity)}</strong>
          </li>
        );
      })}
    </ul>
  );
}

export function CartTotals() {
  const { subtotal, lines } = useCart();
  if (lines.length === 0) return null;
  const total = subtotal + brand.deliveryFee;
  return (
    <dl className="totals">
      <div><dt>Products total</dt><dd>{formatPrice(subtotal)}</dd></div>
      <div><dt>Delivery</dt><dd>{formatPrice(brand.deliveryFee)}</dd></div>
      <div className="grand"><dt>Total to pay at your door</dt><dd>{formatPrice(total)}</dd></div>
      <p className="fine-print">
        Delivery Rs {brand.deliveryFee} includes cash handling. If you order more
        than one item, we confirm the final delivery charge on our call.
      </p>
    </dl>
  );
}

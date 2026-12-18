"use client";

import Link from "next/link";
import { brand, categories } from "@/lib/brand";
import { useCart } from "./CartProvider";

export default function Header() {
  const { count, openCart } = useCart();
  return (
    <header className="site-header">
      <div className="announce">Cash on Delivery · Pay at Your Door</div>
      <div className="container header-row">
        <Link href="/" className="logo" aria-label={`${brand.name} home`}>
          <span className="logo-mark" aria-hidden="true">❤</span>
          <span>{brand.name}</span>
        </Link>
        <form className="header-search" action="/shop" method="get" role="search">
          <label className="sr-only" htmlFor="site-search">Search products</label>
          <input id="site-search" name="q" type="search" placeholder="Search products…" autoComplete="off" />
          <button type="submit" aria-label="Search">🔍</button>
        </form>
        <button className="cart-btn" onClick={openCart} aria-label={`Open cart, ${count} items`}>
          🛒 Cart <span className="cart-count">{count}</span>
        </button>
      </div>
      <nav className="main-nav container" aria-label="Main navigation">
        <Link href="/">Home</Link>
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`}>{c.navLabel}</Link>
        ))}
        <Link href="/shop">All Products</Link>
      </nav>
    </header>
  );
}

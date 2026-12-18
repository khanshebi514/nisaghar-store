"use client";

import { useMemo, useState } from "react";
import { categories } from "@/lib/brand";
import { evidenceScore, products, type Product } from "@/lib/products";
import ProductCard from "./ProductCard";

type SortKey = "featured" | "price-low" | "price-high" | "rating" | "loved";

export default function ShopClient({ initialCategory = "all", initialQuery = "" }: { initialCategory?: string; initialQuery?: string }) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("featured");

  const visible = useMemo(() => {
    let list: Product[] = products;
    if (category !== "all") list = list.filter((p) => p.categorySlug === category);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q));
    const sorted = [...list];
    switch (sort) {
      case "price-low": sorted.sort((a, b) => a.price - b.price); break;
      case "price-high": sorted.sort((a, b) => b.price - a.price); break;
      case "rating": sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1)); break;
      case "loved": sorted.sort((a, b) => (b.lovedBy ?? -1) - (a.lovedBy ?? -1)); break;
      default: sorted.sort((a, b) => evidenceScore(b) - evidenceScore(a));
    }
    return sorted;
  }, [category, query, sort]);

  return (
    <div>
      <div className="shop-controls">
        <div className="filter-chips" role="group" aria-label="Filter by category">
          <button className={category === "all" ? "chip active" : "chip"} onClick={() => setCategory("all")}>
            All Products
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              className={category === c.slug ? "chip active" : "chip"}
              onClick={() => setCategory(c.slug)}
              aria-pressed={category === c.slug}
            >
              {c.emoji} {c.navLabel}
            </button>
          ))}
        </div>
        <div className="shop-tools">
          <label className="search-box">
            <span className="sr-only">Search products</span>
            <input
              type="search"
              placeholder="Type product name…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label>
            <span className="sr-only">Sort products</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="featured">Best Selling</option>
              <option value="price-low">Price: Low First</option>
              <option value="price-high">Price: High First</option>
              <option value="rating">Top Rated</option>
              <option value="loved">Most Popular</option>
            </select>
          </label>
        </div>
      </div>

      <p className="result-count" aria-live="polite">Showing {visible.length} product{visible.length === 1 ? "" : "s"}</p>

      {visible.length === 0 ? (
        <div className="empty-state">
          <p>Sorry, no product found. Please try another name.</p>
          <button className="btn btn-primary" onClick={() => { setQuery(""); setCategory("all"); }}>
            Show All Products
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {visible.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";

export default function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const items = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/shop", label: "Shop", icon: "🛍️" },
    { href: "/cart", label: "Cart", icon: "🛒" },
  ];
  return (
    <nav className="bottom-nav" aria-label="Quick navigation">
      {items.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
            <span className="bottom-nav-icon" aria-hidden="true">
              {item.icon}
              {item.href === "/cart" && count > 0 && <span className="bottom-nav-count">{count}</span>}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

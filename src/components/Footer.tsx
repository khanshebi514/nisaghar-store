import Link from "next/link";
import { brand, categories } from "@/lib/brand";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-simple">
        <p className="footer-logo">{brand.name}</p>
        <p className="footer-tagline">{brand.tagline}</p>
        <nav aria-label="Shop categories">
          {categories.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`}>{c.navLabel}</Link>
          ))}
          <Link href="/shop">All Products</Link>
        </nav>
        <p>💵 Cash on Delivery &nbsp;·&nbsp; 🚚 Delivery in 3–5 Days &nbsp;·&nbsp; ↩️ 7-Day Easy Return</p>
        <p>💬 WhatsApp par order ya sawal: <a href={`https://wa.me/${brand.whatsappNumber}`}>{brand.whatsappDisplay}</a></p>
        <p className="footer-note">
          Note: All our products are carefully selected from trusted suppliers. We are committed
          to bringing you the best possible quality at the most reasonable prices, delivered with
          care to your doorstep.
        </p>
        <p className="footer-bottom">© {new Date().getFullYear()} {brand.name}</p>
      </div>
    </footer>
  );
}

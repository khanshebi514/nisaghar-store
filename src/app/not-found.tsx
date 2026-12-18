import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container section narrow">
      <div className="empty-state">
        <h1>Page Not Found</h1>
        <p>This page may have moved. Let us take you back to the care you came for.</p>
        <Link href="/shop" className="btn btn-primary">Shop All Products</Link>
      </div>
    </div>
  );
}

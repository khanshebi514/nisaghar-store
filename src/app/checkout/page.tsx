import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — Cash on Delivery",
  description: "Place your NisaGhar order with cash on delivery. No advance payment; pay at your door in 3-5 days.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="container section">
      <h1>Place Your Order</h1>
      <p className="section-sub">Cash on Delivery — pay at your door. No advance payment.</p>
      <CheckoutClient />
    </div>
  );
}

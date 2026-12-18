import type { Metadata } from "next";
import { Suspense } from "react";
import OrderSuccessClient from "@/components/OrderSuccessClient";

export const metadata: Metadata = {
  title: "Order Placed",
  robots: { index: false, follow: false },
};

export default function OrderSuccessPage() {
  return (
    <div className="container section narrow">
      <Suspense fallback={<p>Loading your order…</p>}>
        <OrderSuccessClient />
      </Suspense>
    </div>
  );
}

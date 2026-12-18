"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatPrice } from "@/lib/products";
import { buildWhatsAppLink, LAST_ORDER_KEY, type Order } from "@/lib/orders";
import { brand } from "@/lib/brand";

export default function OrderSuccessClient() {
  const params = useSearchParams();
  const orderId = params.get("order");
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Order;
        if (!orderId || saved.id === orderId) setOrder(saved);
      }
    } catch { /* ignore */ }
  }, [orderId]);

  const whatsAppLink = order
    ? buildWhatsAppLink(order, process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? brand.whatsappNumber)
    : null;

  return (
    <div className="success-box">
      <p className="success-icon" aria-hidden="true">✅</p>
      <h1>Shukriya! Your order is placed.</h1>
      {orderId && <p>Your order number is <strong>{orderId}</strong>.</p>}
      <p className="success-call">📞 We will call you to confirm your order.</p>
      {order && (
        <>
          <p>
            {order.customer.name}, please keep <strong>{formatPrice(order.total)}</strong> ready —
            you pay cash when your parcel arrives in {order.customer.city} (3–5 days).
          </p>
          <ul className="order-items">
            {order.items.map((item) => (
              <li key={item.slug}>{item.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}</li>
            ))}
          </ul>
          <p className="fine-print">
            Products {formatPrice(order.subtotal)} + delivery {formatPrice(order.delivery)}.
            We will call {order.customer.phone} to confirm.
          </p>
        </>
      )}
      <p>✅ Aap ki details hamaray paas puhch gayi hain.</p>
      {whatsAppLink && (
        <>
          <p className="success-call">Ab ek tap me WhatsApp par bhi confirm kar dein:</p>
          <a href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-block btn-large">
            💬 WhatsApp par Order Confirm Karen
          </a>
          <p className="fine-print">Button dabane se aap ka pura order tayyar message ki surat me hamaray WhatsApp par khul jayega — bas Send dabana hai.</p>
        </>
      )}
      <p>↩️ 7-day easy return if anything is not right.</p>
      <Link href="/shop" className="btn btn-primary">Continue Shopping</Link>
    </div>
  );
}

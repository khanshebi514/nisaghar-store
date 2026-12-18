"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { brand } from "@/lib/brand";
import { formatPrice } from "@/lib/products";
import { LAST_ORDER_KEY, type Order } from "@/lib/orders";
import { CartLines, CartTotals, useCart } from "./CartProvider";

interface FormState { name: string; phone: string; city: string; address: string; notes: string }
type Errors = Partial<Record<keyof FormState, string>>;

export default function CheckoutClient() {
  const { lines, subtotal, clear } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<FormState>({ name: "", phone: "", city: "", address: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [placing, setPlacing] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate(): boolean {
    const next: Errors = {};
    if (form.name.trim().length < 3) next.name = "Please enter your full name.";
    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone.trim())) next.phone = "Please enter a valid mobile number (e.g. 03xx-xxxxxxx).";
    if (form.city.trim().length < 2) next.city = "Please enter your city.";
    if (form.address.trim().length < 10) next.address = "Please enter your complete address (house, street, area).";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (lines.length === 0 || !validate()) return;
    setPlacing(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: form.name.trim(), phone: form.phone.trim(), city: form.city.trim(),
            address: form.address.trim(), notes: form.notes.trim(),
          },
          items: lines.map((line) => ({ slug: line.slug, quantity: line.quantity })),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { order?: Order; error?: string };
      if (!response.ok || !data.order) {
        setSubmitError(data.error ?? "Order nahi lag saka. Dobara try karen, ya WhatsApp par order kar dein.");
        setPlacing(false);
        return;
      }
      // Order is saved in the dashboard. Keep a copy for the success page
      // (WhatsApp confirmation button) and only now clear the cart.
      try { sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(data.order)); } catch { /* ignore */ }
      clear();
      router.push(`/order-success?order=${encodeURIComponent(data.order.id)}`);
    } catch {
      setSubmitError("Internet ka masla lag raha hai. Dobara try karen, ya WhatsApp par order kar dein.");
      setPlacing(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="empty-state">
        <p>Your cart is empty.</p>
        <Link href="/shop" className="btn btn-primary">See Products</Link>
      </div>
    );
  }

  return (
    <form className="checkout-grid" onSubmit={placeOrder} noValidate>
      <section aria-labelledby="delivery-heading">
        <h2 id="delivery-heading">Your Details</h2>
        <p className="fine-print">Pay {formatPrice(subtotal + brand.deliveryFee)} cash at your door. We will call you to confirm.</p>
        <label>
          Your Name *
          <input value={form.name} onChange={set("name")} autoComplete="name" placeholder="e.g. Ayesha Khan" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
        <label>
          Mobile Number *
          <input value={form.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" placeholder="03xx-xxxxxxx" />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </label>
        <label>
          City *
          <input value={form.city} onChange={set("city")} autoComplete="address-level2" placeholder="e.g. Lahore" />
          {errors.city && <span className="field-error">{errors.city}</span>}
        </label>
        <label>
          Your Address *
          <textarea value={form.address} onChange={set("address")} autoComplete="street-address" rows={3} placeholder="House / street / area / nearest landmark" />
          {errors.address && <span className="field-error">{errors.address}</span>}
        </label>
        <label>
          Any note for us? (optional)
          <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Anything we should know?" />
        </label>
      </section>

      <section aria-labelledby="summary-heading" className="order-summary">
        <h2 id="summary-heading">Your Order</h2>
        <CartLines />
        <CartTotals />
        <button type="submit" className="btn btn-primary btn-block btn-large" disabled={placing}>
          {placing ? "Please wait…" : `Place Order · Pay ${formatPrice(subtotal + brand.deliveryFee)} at Door`}
        </button>
        {submitError && <p className="form-error" role="alert">{submitError}</p>}
        <p className="fine-print">🚚 Delivery in 3–5 days · ↩️ 7-day easy return</p>
      </section>
    </form>
  );
}

import { randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { brand } from "@/lib/brand";
import { getProduct } from "@/lib/products";
import type { Order, OrderItem } from "@/lib/orders";
import { createOrder, listOrders, StoreNotConfiguredError } from "@/lib/server/orders-store";
import { isAdminRequest, isDevOpenAdmin } from "@/lib/server/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function newOrderId(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += chars[randomInt(chars.length)];
  return `NG-${suffix}`;
}

interface IncomingItem { slug?: unknown; quantity?: unknown }

/**
 * Place an order. Prices are always recomputed on the server from
 * src/data/products.json — client-sent prices are ignored.
 */
export async function POST(request: NextRequest) {
  let body: { customer?: Record<string, unknown>; items?: IncomingItem[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const customerRaw = body.customer ?? {};
  const customer = {
    name: String(customerRaw.name ?? "").trim(),
    phone: String(customerRaw.phone ?? "").trim(),
    city: String(customerRaw.city ?? "").trim(),
    address: String(customerRaw.address ?? "").trim(),
    notes: String(customerRaw.notes ?? "").trim().slice(0, 500),
  };

  const errors: Record<string, string> = {};
  if (customer.name.length < 3) errors.name = "Please enter your full name.";
  if (!/^[0-9+\-\s]{10,15}$/.test(customer.phone)) errors.phone = "Please enter a valid mobile number (e.g. 03xx-xxxxxxx).";
  if (customer.city.length < 2) errors.city = "Please enter your city.";
  if (customer.address.length < 10) errors.address = "Please enter your complete address (house, street, area).";

  const incoming = Array.isArray(body.items) ? body.items : [];
  const items: OrderItem[] = [];
  for (const line of incoming.slice(0, 50)) {
    const slug = String(line.slug ?? "");
    const quantity = Math.floor(Number(line.quantity));
    const product = getProduct(slug);
    if (!product || !Number.isFinite(quantity) || quantity < 1 || quantity > 20) continue;
    const existing = items.find((i) => i.slug === slug);
    if (existing) existing.quantity = Math.min(existing.quantity + quantity, 20);
    else items.push({ slug: product.slug, name: product.name, price: product.price, quantity, image: product.images[0] ?? "" });
  }
  if (items.length === 0) errors.items = "Your cart is empty.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Please check the form.", errors }, { status: 400 });
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const order: Order = {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    status: "New",
    customer,
    items,
    subtotal,
    delivery: brand.deliveryFee,
    total: subtotal + brand.deliveryFee,
  };

  try {
    await createOrder(order);
  } catch (err) {
    if (err instanceof StoreNotConfiguredError) {
      return NextResponse.json(
        { error: "Online ordering is not switched on yet. Please order on WhatsApp." },
        { status: 503 },
      );
    }
    console.error("Failed to save order", err);
    return NextResponse.json({ error: "Order could not be saved. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ order }, { status: 201 });
}

/** Admin only: list orders, newest first. Customer data is never public. */
export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }
  try {
    const orders = await listOrders();
    return NextResponse.json({ orders, devMode: isDevOpenAdmin() });
  } catch (err) {
    if (err instanceof StoreNotConfiguredError) {
      return NextResponse.json({ error: "Order database is not configured (DATABASE_URL missing)." }, { status: 503 });
    }
    console.error("Failed to list orders", err);
    return NextResponse.json({ error: "Could not load orders." }, { status: 500 });
  }
}

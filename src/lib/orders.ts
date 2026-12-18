export type OrderStatus = "New" | "Confirmed" | "Delivered" | "Cancelled";
export const ORDER_STATUSES: OrderStatus[] = ["New", "Confirmed", "Delivered", "Cancelled"];

export interface OrderItem {
  slug: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: { name: string; phone: string; city: string; address: string; notes: string };
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
}

export const CART_KEY = "nisaghar_cart";
/** The just-placed order, kept only in this browser tab so the success page can show it. */
export const LAST_ORDER_KEY = "nisaghar_last_order";

function rs(value: number): string {
  return `Rs ${value.toLocaleString("en-PK")}`;
}

/**
 * WhatsApp confirmation link with the full order prefilled, so the customer
 * can confirm in one tap and know her details reached us.
 * Returns null when no WhatsApp number is configured (button stays hidden).
 */
export function buildWhatsAppLink(order: Order, rawNumber: string | undefined): string | null {
  const number = (rawNumber ?? "").replace(/[^0-9]/g, "");
  if (number.length < 10) return null;
  const lines = [
    "Assalam-o-Alaikum NisaGhar! Main ne website par order place kiya hai, please confirm kar dein.",
    "",
    `Order Number: ${order.id}`,
    `Naam: ${order.customer.name}`,
    `Mobile: ${order.customer.phone}`,
    `Sheher: ${order.customer.city}`,
    `Address: ${order.customer.address}`,
  ];
  if (order.customer.notes) lines.push(`Note: ${order.customer.notes}`);
  lines.push("", "Products:");
  for (const item of order.items) {
    lines.push(`- ${item.name} x ${item.quantity} = ${rs(item.price * item.quantity)}`);
  }
  lines.push(
    "",
    `Products Total: ${rs(order.subtotal)}`,
    `Delivery: ${rs(order.delivery)}`,
    `Darwazay par total dene hain (Cash on Delivery): ${rs(order.total)}`,
    "",
    "Shukriya!",
  );
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;
}

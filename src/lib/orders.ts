export type OrderStatus = "New" | "Confirmed" | "Delivered" | "Cancelled";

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

export const ORDERS_KEY = "nisaghar_orders";
export const CART_KEY = "nisaghar_cart";

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: Order[]) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

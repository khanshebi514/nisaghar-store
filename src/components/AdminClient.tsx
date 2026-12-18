"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/products";
import { loadOrders, saveOrders, type Order, type OrderStatus } from "@/lib/orders";

const STATUSES: OrderStatus[] = ["New", "Confirmed", "Delivered", "Cancelled"];

export default function AdminClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"All" | OrderStatus>("All");

  useEffect(() => { setOrders(loadOrders()); }, []);

  function updateStatus(id: string, status: OrderStatus) {
    const next = orders.map((o) => (o.id === id ? { ...o, status } : o));
    setOrders(next);
    saveOrders(next);
  }

  function removeOrder(id: string) {
    const next = orders.filter((o) => o.id !== id);
    setOrders(next);
    saveOrders(next);
  }

  const visible = filter === "All" ? orders : orders.filter((o) => o.status === filter);
  const revenue = orders.filter((o) => o.status === "Delivered").reduce((s, o) => s + o.total, 0);

  return (
    <div>
      <div className="admin-stats">
        <div><strong>{orders.length}</strong><span>Total orders</span></div>
        <div><strong>{orders.filter((o) => o.status === "New").length}</strong><span>New</span></div>
        <div><strong>{orders.filter((o) => o.status === "Confirmed").length}</strong><span>Confirmed</span></div>
        <div><strong>{formatPrice(revenue)}</strong><span>Delivered value</span></div>
      </div>

      <div className="filter-chips" role="group" aria-label="Filter orders by status">
        {(["All", ...STATUSES] as const).map((s) => (
          <button key={s} className={filter === s ? "chip active" : "chip"} onClick={() => setFilter(s)}>
            {s}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">
          <p>No {filter === "All" ? "" : filter.toLowerCase() + " "}orders yet on this device.</p>
          <p className="fine-print">Orders placed in this browser appear here. Real order notifications need the backend step (see README).</p>
        </div>
      ) : (
        <ul className="order-list">
          {visible.map((order) => (
            <li key={order.id} className="order-card">
              <div className="order-head">
                <div>
                  <strong>{order.id}</strong>
                  <span>{new Date(order.createdAt).toLocaleString("en-PK")}</span>
                </div>
                <label>
                  <span className="sr-only">Status for order {order.id}</span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                    className={`status-select status-${order.status.toLowerCase()}`}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
              </div>
              <p>
                <strong>{order.customer.name}</strong> · {order.customer.phone} · {order.customer.city}
                <br />{order.customer.address}
                {order.customer.notes && <><br />Note: {order.customer.notes}</>}
              </p>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.slug}>{item.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}</li>
                ))}
              </ul>
              <p className="order-total">
                Subtotal {formatPrice(order.subtotal)} + Delivery {formatPrice(order.delivery)} ={" "}
                <strong>{formatPrice(order.total)} COD</strong>
              </p>
              <button className="remove-btn" onClick={() => removeOrder(order.id)}>Delete order</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

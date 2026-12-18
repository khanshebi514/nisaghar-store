"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/products";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";

type LoadState = "loading" | "login" | "ready" | "error";

export default function AdminClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"All" | OrderStatus>("All");
  const [state, setState] = useState<LoadState>("loading");
  const [devMode, setDevMode] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      if (response.status === 401) { setState("login"); return; }
      const data = (await response.json().catch(() => ({}))) as {
        orders?: Order[]; devMode?: boolean; error?: string;
      };
      if (!response.ok || !data.orders) {
        setLoadError(data.error ?? "Orders load nahi ho sakay.");
        setState("error");
        return;
      }
      setOrders(data.orders);
      setDevMode(Boolean(data.devMode));
      setState("ready");
    } catch {
      setLoadError("Server se rabta nahi ho saka.");
      setState("error");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    if (!response || !response.ok) {
      const data = response ? ((await response.json().catch(() => ({}))) as { error?: string }) : {};
      setLoginError(data.error ?? "Login nahi ho saka.");
      return;
    }
    setPassword("");
    setState("loading");
    void load();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    setOrders([]);
    setState("login");
  }

  async function updateStatus(id: string, status: OrderStatus) {
    const previous = orders;
    setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
    const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => null);
    if (!response || !response.ok) setOrders(previous);
  }

  if (state === "loading") return <p>Orders load ho rahe hain…</p>;

  if (state === "login") {
    return (
      <form className="admin-login" onSubmit={login}>
        <h2>Admin Login</h2>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Admin password"
          />
        </label>
        {loginError && <p className="form-error" role="alert">{loginError}</p>}
        <button type="submit" className="btn btn-primary btn-block btn-large">Login</button>
      </form>
    );
  }

  if (state === "error") {
    return (
      <div className="empty-state">
        <p>{loadError}</p>
        <button className="btn btn-primary" onClick={() => { setState("loading"); void load(); }}>
          Dobara try karen
        </button>
      </div>
    );
  }

  const visible = filter === "All" ? orders : orders.filter((o) => o.status === filter);
  const revenue = orders.filter((o) => o.status === "Delivered").reduce((s, o) => s + o.total, 0);

  return (
    <div>
      {devMode && (
        <p className="admin-warning" role="note">
          ⚠️ Dev mode: ADMIN_PASSWORD set nahi hai, is liye local testing ke liye
          dashboard khula hai. Live website par ADMIN_PASSWORD lazmi set karen.
        </p>
      )}
      <div className="admin-stats">
        <div><strong>{orders.length}</strong><span>Total orders</span></div>
        <div><strong>{orders.filter((o) => o.status === "New").length}</strong><span>New</span></div>
        <div><strong>{orders.filter((o) => o.status === "Confirmed").length}</strong><span>Confirmed</span></div>
        <div><strong>{formatPrice(revenue)}</strong><span>Delivered value</span></div>
      </div>

      <div className="filter-chips" role="group" aria-label="Filter orders by status">
        {([ "All", ...ORDER_STATUSES ] as const).map((s) => (
          <button key={s} className={filter === s ? "chip active" : "chip"} onClick={() => setFilter(s)}>
            {s}
          </button>
        ))}
        <button className="chip" onClick={() => void load()}>↻ Refresh</button>
        {!devMode && <button className="chip" onClick={() => void logout()}>Logout</button>}
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">
          <p>Abhi koi {filter === "All" ? "" : filter.toLowerCase() + " "}order nahi hai.</p>
          <p className="fine-print">Jab koi customer website se order karega, wo yahan foran nazar aayega.</p>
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
                    onChange={(e) => void updateStatus(order.id, e.target.value as OrderStatus)}
                    className={`status-select status-${order.status.toLowerCase()}`}
                  >
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

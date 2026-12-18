import { promises as fs } from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import type { Order, OrderStatus } from "@/lib/orders";

/**
 * Order storage.
 * - Production: Postgres via DATABASE_URL (Neon from the Vercel Marketplace).
 * - Local development without DATABASE_URL: a gitignored JSON file (.data/orders.json)
 *   so the full flow is testable on a laptop.
 * - Production without DATABASE_URL: throws StoreNotConfiguredError so the API
 *   returns a clear 503 instead of pretending the order was saved.
 */
export class StoreNotConfiguredError extends Error {
  constructor() {
    super("Order database is not configured (DATABASE_URL is missing).");
    this.name = "StoreNotConfiguredError";
  }
}

const databaseUrl = process.env.DATABASE_URL;
const isProduction = process.env.NODE_ENV === "production";

function requireStore(): "postgres" | "file" {
  if (databaseUrl) return "postgres";
  if (isProduction) throw new StoreNotConfiguredError();
  return "file";
}

/* ---------------- Postgres (Neon serverless driver) ---------------- */

type Sql = ReturnType<typeof neon>;
let sqlClient: Sql | null = null;
let tableReady: Promise<void> | null = null;

function getSql(): Sql {
  if (!sqlClient) sqlClient = neon(databaseUrl as string);
  return sqlClient;
}

async function ensureTable(sql: Sql): Promise<void> {
  if (!tableReady) {
    tableReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          status TEXT NOT NULL DEFAULT 'New',
          customer_name TEXT NOT NULL,
          customer_phone TEXT NOT NULL,
          customer_city TEXT NOT NULL,
          customer_address TEXT NOT NULL,
          customer_notes TEXT NOT NULL DEFAULT '',
          items JSONB NOT NULL,
          subtotal INTEGER NOT NULL,
          delivery INTEGER NOT NULL,
          total INTEGER NOT NULL
        )`;
    })();
  }
  await tableReady;
}

interface OrderRow {
  id: string;
  created_at: string | Date;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  customer_city: string;
  customer_address: string;
  customer_notes: string;
  items: Order["items"];
  subtotal: number;
  delivery: number;
  total: number;
}

function rowToOrder(row: OrderRow): Order {
  return {
    id: row.id,
    createdAt: new Date(row.created_at).toISOString(),
    status: row.status,
    customer: {
      name: row.customer_name,
      phone: row.customer_phone,
      city: row.customer_city,
      address: row.customer_address,
      notes: row.customer_notes ?? "",
    },
    items: row.items,
    subtotal: Number(row.subtotal),
    delivery: Number(row.delivery),
    total: Number(row.total),
  };
}

/* ---------------- Local file store (development only) ---------------- */

const dataFile = path.join(process.cwd(), ".data", "orders.json");

async function readFileOrders(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(dataFile, "utf8");
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeFileOrders(orders: Order[]): Promise<void> {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(orders, null, 2), "utf8");
}

/* ---------------- Public API ---------------- */

export async function createOrder(order: Order): Promise<Order> {
  if (requireStore() === "postgres") {
    const sql = getSql();
    await ensureTable(sql);
    await sql`
      INSERT INTO orders (id, created_at, status, customer_name, customer_phone,
        customer_city, customer_address, customer_notes, items, subtotal, delivery, total)
      VALUES (${order.id}, ${order.createdAt}, ${order.status}, ${order.customer.name},
        ${order.customer.phone}, ${order.customer.city}, ${order.customer.address},
        ${order.customer.notes}, ${JSON.stringify(order.items)}::jsonb,
        ${order.subtotal}, ${order.delivery}, ${order.total})`;
    return order;
  }
  const orders = await readFileOrders();
  orders.unshift(order);
  await writeFileOrders(orders);
  return order;
}

export async function listOrders(): Promise<Order[]> {
  if (requireStore() === "postgres") {
    const sql = getSql();
    await ensureTable(sql);
    const rows = (await sql`
      SELECT id, created_at, status, customer_name, customer_phone, customer_city,
        customer_address, customer_notes, items, subtotal, delivery, total
      FROM orders ORDER BY created_at DESC LIMIT 500`) as unknown as OrderRow[];
    return rows.map(rowToOrder);
  }
  const orders = await readFileOrders();
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order | null> {
  if (requireStore() === "postgres") {
    const sql = getSql();
    await ensureTable(sql);
    const rows = (await sql`
      UPDATE orders SET status = ${status} WHERE id = ${id}
      RETURNING id, created_at, status, customer_name, customer_phone, customer_city,
        customer_address, customer_notes, items, subtotal, delivery, total`) as unknown as OrderRow[];
    return rows.length > 0 ? rowToOrder(rows[0]) : null;
  }
  const orders = await readFileOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return null;
  order.status = status;
  await writeFileOrders(orders);
  return order;
}

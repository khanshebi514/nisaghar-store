import { NextRequest, NextResponse } from "next/server";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/orders";
import { updateOrderStatus, StoreNotConfiguredError } from "@/lib/server/orders-store";
import { isAdminRequest } from "@/lib/server/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Admin only: change an order's status. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }
  const { id } = await params;
  let status: string;
  try {
    status = String((await request.json()).status ?? "");
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return NextResponse.json({ error: "Unknown status." }, { status: 400 });
  }
  try {
    const order = await updateOrderStatus(id, status as OrderStatus);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json({ order });
  } catch (err) {
    if (err instanceof StoreNotConfiguredError) {
      return NextResponse.json({ error: "Order database is not configured (DATABASE_URL missing)." }, { status: 503 });
    }
    console.error("Failed to update order", err);
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }
}

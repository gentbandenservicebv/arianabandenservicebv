import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendOrderStatusEmail } from "@/lib/email";

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "ready_for_pickup",
  "shipped",
  "completed",
  "cancelled",
]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if ((session.user as { role?: string }).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const status = typeof body.status === "string" ? body.status.trim() : "";

  if (!ALLOWED_STATUSES.has(status)) {
    return NextResponse.json(
      { error: "Invalid order status." },
      { status: 400 }
    );
  }

  const existing = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    include: { items: true },
  });

  if (existing.status !== status) {
    await sendOrderStatusEmail({
      to: updated.customerEmail,
      customerName: updated.customerName,
      orderId: updated.id,
      status: updated.status,
      fulfillment: updated.fulfillment,
      total: updated.total,
      items: updated.items,
    });
  }

  return NextResponse.json({ order: updated });
}

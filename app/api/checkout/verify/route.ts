import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId");
  const sessionId = searchParams.get("session_id");

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (stripeKey && sessionId && order.status === "pending") {
    try {
      const stripe = new Stripe(stripeKey);
      const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
      if (stripeSession.payment_status === "paid") {
        const result = await prisma.$transaction(async (tx) => {
          const res = await tx.order.updateMany({
            where: { id: order.id, status: "pending" },
            data: { status: "confirmed" },
          });
          if (res.count === 1) {
            for (const item of order.items) {
              const tire = await tx.tire.findUnique({
                where: { id: item.tireId },
                select: { stock: true },
              });
              if (tire) {
                await tx.tire.update({
                  where: { id: item.tireId },
                  data: { stock: Math.max(0, tire.stock - item.quantity) },
                });
              }
            }
          }
          const refreshed = await tx.order.findUnique({
            where: { id: order.id },
            include: { items: true },
          });
          return { newlyConfirmed: res.count === 1, refreshed };
        });

        if (result.newlyConfirmed && result.refreshed) {
          await sendOrderConfirmationEmail({
            to: result.refreshed.customerEmail,
            customerName: result.refreshed.customerName,
            orderId: result.refreshed.id,
            fulfillment: result.refreshed.fulfillment,
            preferredDate: result.refreshed.preferredDate,
            address: result.refreshed.address,
            postalCity: result.refreshed.postalCity,
            mountingTotal: result.refreshed.mountingTotal,
            shippingFee: result.refreshed.shippingFee,
            total: result.refreshed.total,
            items: result.refreshed.items,
            customerPhone: result.refreshed.customerPhone,
            licensePlate: result.refreshed.licensePlate,
          });
        }

        return NextResponse.json({ order: result.refreshed ?? order });
      }
    } catch {
      // Return current order state if verification fails
    }
  }

  return NextResponse.json({ order });
}

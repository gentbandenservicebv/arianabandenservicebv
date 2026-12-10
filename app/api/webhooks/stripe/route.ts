import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import {
  sendOrderConfirmationEmail,
  sendOrderFailedEmail,
} from "@/lib/email";

export async function POST(req: Request) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 503 }
    );
  }

  const reqHeaders = await headers();
  const signature = reqHeaders.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header." },
      { status: 400 }
    );
  }

  const rawBody = await req.text();
  const stripe = new Stripe(stripeKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Webhook signature verification failed: ${err.message}`
            : "Invalid signature",
      },
      { status: 400 }
    );
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;

      if (orderId && session.payment_status === "paid") {
        const confirmedOrder = await prisma.$transaction(async (tx) => {
          const updated = await tx.order.updateMany({
            where: { id: orderId, status: "pending" },
            data: { status: "confirmed" },
          });

          if (updated.count === 1) {
            const items = await tx.orderItem.findMany({
              where: { orderId },
            });
            for (const item of items) {
              const tire = await tx.tire.findUnique({
                where: { id: item.tireId },
                select: { stock: true },
              });
              if (tire) {
                await tx.tire.update({
                  where: { id: item.tireId },
                  data: {
                    stock: Math.max(0, tire.stock - item.quantity),
                  },
                });
              }
            }
            return tx.order.findUnique({
              where: { id: orderId },
              include: { items: true },
            });
          }
          return null;
        });

        if (confirmedOrder) {
          await sendOrderConfirmationEmail({
            to: confirmedOrder.customerEmail,
            customerName: confirmedOrder.customerName,
            orderId: confirmedOrder.id,
            fulfillment: confirmedOrder.fulfillment,
            preferredDate: confirmedOrder.preferredDate,
            address: confirmedOrder.address,
            postalCity: confirmedOrder.postalCity,
            mountingTotal: confirmedOrder.mountingTotal,
            shippingFee: confirmedOrder.shippingFee,
            total: confirmedOrder.total,
            items: confirmedOrder.items,
            customerPhone: confirmedOrder.customerPhone,
            licensePlate: confirmedOrder.licensePlate,
          });
        }
      }
    } else if (
      event.type === "checkout.session.expired" ||
      event.type === "checkout.session.async_payment_failed"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      if (orderId) {
        const cancelled = await prisma.order.updateMany({
          where: { id: orderId, status: "pending" },
          data: { status: "cancelled" },
        });
        if (cancelled.count === 1 && event.type === "checkout.session.async_payment_failed") {
          const order = await prisma.order.findUnique({ where: { id: orderId } });
          if (order) {
            await sendOrderFailedEmail({
              to: order.customerEmail,
              customerName: order.customerName,
              orderId: order.id,
              total: order.total,
            });
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook handler error:", err);
    return NextResponse.json(
      { error: "Webhook handler failed." },
      { status: 500 }
    );
  }
}

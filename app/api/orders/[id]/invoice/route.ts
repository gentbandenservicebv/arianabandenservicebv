import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateOrderInvoicePdf } from "@/lib/invoice-pdf";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id");

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let authorized = false;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    const role = (session.user as { role?: string }).role;
    const isOwner =
      order.userId === session.user.id ||
      order.customerEmail.toLowerCase() === session.user.email.toLowerCase();
    if (role === "admin" || isOwner) {
      authorized = true;
    }
  }

  if (!authorized && sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
      if (stripeSession.metadata?.orderId === order.id) {
        authorized = true;
      }
    } catch {
      // Ignore invalid Stripe session_id
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  const pdfBytes = await generateOrderInvoicePdf(order, {
    shopName: settings.shopName,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    vatNumber: "BE1007381127",
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="factuur-${order.id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

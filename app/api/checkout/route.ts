import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatTireSize } from "@/lib/tires";
import {
  getMountingFeeForRim,
  normalizeMountingFeesByRim,
} from "@/lib/settings";

export async function POST(req: Request) {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json(
        {
          error:
            "STRIPE_SECRET_KEY is not configured in .env.local. Add your Stripe secret key to enable payments.",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const {
      items,
      fulfillment,
      customerName,
      customerEmail,
      customerPhone,
      licensePlate,
      preferredDate,
      address,
      postalCity,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }
    if (!customerName || !customerEmail || !customerPhone) {
      return NextResponse.json(
        { error: "Please fill in your name, email, and phone number." },
        { status: 400 }
      );
    }

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const tireIds = items.map((i: { tireId: string }) => String(i.tireId));
    const [dbTires, settingsRow] = await Promise.all([
      prisma.tire.findMany({
        where: { id: { in: tireIds } },
      }),
      prisma.siteSettings.upsert({
        where: { id: "default" },
        update: {},
        create: { id: "default" },
      }),
    ]);

    const siteSettings = {
      ...settingsRow,
      mountingFeesByRim: normalizeMountingFeesByRim(
        settingsRow.mountingFeesByRim
      ),
    };
    const dbTireMap = new Map(dbTires.map((t) => [t.id, t]));

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    const orderItemsData: {
      tireId: string;
      brand: string;
      model: string;
      size: string;
      condition: string;
      quantity: number;
      unitPrice: number;
    }[] = [];

    let totalTires = 0;
    let tiresSubtotal = 0;

    for (const item of items) {
      const dbTire = dbTireMap.get(String(item.tireId));
      if (!dbTire) {
        return NextResponse.json(
          { error: `Tire ${item.tireId} was not found in database.` },
          { status: 400 }
        );
      }
      const qty = Math.max(1, Number(item.quantity) || 1);
      const size = formatTireSize(dbTire);
      totalTires += qty;
      tiresSubtotal += dbTire.price * qty;

      orderItemsData.push({
        tireId: dbTire.id,
        brand: dbTire.brand,
        model: dbTire.model,
        size,
        condition: dbTire.condition,
        quantity: qty,
        unitPrice: dbTire.price,
      });

      lineItems.push({
        quantity: qty,
        price_data: {
          currency: "eur",
          unit_amount: Math.round(dbTire.price * 100),
          product_data: {
            name: `${dbTire.brand} ${dbTire.model} (${size})`,
            description: `${dbTire.condition.toUpperCase()} • ${dbTire.treadDepthMm.toFixed(1)}mm tread`,
            ...(dbTire.images?.[0] || dbTire.imageUrl
              ? { images: [dbTire.images?.[0] || dbTire.imageUrl || ""] }
              : {}),
          },
        },
      });
    }

    const isWorkshop = fulfillment === "workshop";
    const mountingByRim = new Map<number, { qty: number; fee: number }>();
    let mountingTotal = 0;

    if (isWorkshop) {
      for (const item of items) {
        const dbTire = dbTireMap.get(String(item.tireId));
        if (!dbTire) continue;
        const qty = Math.max(1, Number(item.quantity) || 1);
        const fee = getMountingFeeForRim(siteSettings, dbTire.rimDiameter);
        mountingTotal += fee * qty;
        const prev = mountingByRim.get(dbTire.rimDiameter);
        if (prev) {
          prev.qty += qty;
        } else {
          mountingByRim.set(dbTire.rimDiameter, { qty, fee });
        }
      }
    }

    const shippingFee =
      isWorkshop || totalTires >= siteSettings.freeShippingMinTires
        ? 0
        : siteSettings.singleTireShipping;
    const total = tiresSubtotal + mountingTotal + shippingFee;

    for (const [rim, info] of mountingByRim.entries()) {
      if (info.fee > 0 && info.qty > 0) {
        lineItems.push({
          quantity: info.qty,
          price_data: {
            currency: "eur",
            unit_amount: Math.round(info.fee * 100),
            product_data: {
              name: `Workshop Mounting & Digital Balancing (R${rim})`,
              description:
                "Includes new rubber valve, balancing & disposal at Ariana Bandenservice",
            },
          },
        });
      }
    }

    if (shippingFee > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: Math.round(shippingFee * 100),
          product_data: {
            name: "Standard Shipping (1 Tire)",
          },
        },
      });
    }

    const orderId = `ABS-${Math.floor(100000 + Math.random() * 900000)}`;
    const order = await prisma.order.create({
      data: {
        id: orderId,
        userId: session?.user?.id ?? null,
        customerName: String(customerName).trim(),
        customerEmail: String(customerEmail).trim().toLowerCase(),
        customerPhone: String(customerPhone).trim(),
        licensePlate: licensePlate ? String(licensePlate).trim().toUpperCase() : null,
        fulfillment: isWorkshop ? "workshop" : "delivery",
        preferredDate: isWorkshop ? String(preferredDate || "") : null,
        address: !isWorkshop ? String(address || "") : null,
        postalCity: !isWorkshop ? String(postalCity || "") : null,
        mountingTotal,
        shippingFee,
        total,
        status: "pending",
        items: {
          create: orderItemsData,
        },
      },
    });

    const baseUrl = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(
      /\/$/,
      ""
    );

    const stripe = new Stripe(stripeKey);
    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: order.customerEmail,
      line_items: lineItems,
      metadata: {
        orderId: order.id,
      },
      success_url: `${baseUrl}/checkout/success?orderId=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout/failed?orderId=${order.id}`,
    });

    return NextResponse.json({
      url: stripeSession.url,
      orderId: order.id,
    });
  } catch (err) {
    console.error("POST /api/checkout error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  normalizeAppointmentTimeSlots,
  normalizeClosedWeekdays,
  normalizeMountingFeesByRim,
} from "@/lib/settings";

export async function GET() {
  const row = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return NextResponse.json({
    settings: {
      ...row,
      mountingFeesByRim: normalizeMountingFeesByRim(row.mountingFeesByRim),
      appointmentTimeSlots: normalizeAppointmentTimeSlots(row.appointmentTimeSlots),
      closedWeekdays: normalizeClosedWeekdays(row.closedWeekdays),
    },
  });
}

export async function PATCH(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if ((session.user as { role?: string }).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));

  const data: Record<string, unknown> = {};
  if (typeof body.shopName === "string") data.shopName = body.shopName.trim();
  if (typeof body.address === "string") data.address = body.address.trim();
  if (typeof body.phone === "string") data.phone = body.phone.trim();
  if (typeof body.email === "string") data.email = body.email.trim();
  if (typeof body.openingHours === "string")
    data.openingHours = body.openingHours.trim();
  if (typeof body.promoBannerEn === "string")
    data.promoBannerEn = body.promoBannerEn.trim();
  if (typeof body.promoBannerNl === "string")
    data.promoBannerNl = body.promoBannerNl.trim();
  if (body.defaultLocale === "en" || body.defaultLocale === "nl")
    data.defaultLocale = body.defaultLocale;
  if (typeof body.mountingFeePerTire === "number")
    data.mountingFeePerTire = body.mountingFeePerTire;
  if (body.mountingFeesByRim && typeof body.mountingFeesByRim === "object")
    data.mountingFeesByRim = normalizeMountingFeesByRim(body.mountingFeesByRim);
  if (typeof body.alignmentFee === "number")
    data.alignmentFee = body.alignmentFee;
  if (typeof body.seasonalSwapFee === "number")
    data.seasonalSwapFee = body.seasonalSwapFee;
  if (typeof body.singleTireShipping === "number")
    data.singleTireShipping = body.singleTireShipping;
  if (typeof body.freeShippingMinTires === "number")
    data.freeShippingMinTires = Math.max(1, Math.round(body.freeShippingMinTires));
  if (typeof body.supplierLeadDays === "number")
    data.supplierLeadDays = Math.max(1, Math.round(body.supplierLeadDays));
  if (Array.isArray(body.appointmentTimeSlots))
    data.appointmentTimeSlots = normalizeAppointmentTimeSlots(
      body.appointmentTimeSlots
    );
  if (typeof body.maxBookingsPerSlot === "number")
    data.maxBookingsPerSlot = Math.max(1, Math.min(20, Math.round(body.maxBookingsPerSlot)));
  if (Array.isArray(body.closedWeekdays))
    data.closedWeekdays = normalizeClosedWeekdays(body.closedWeekdays);
  if (typeof body.enableStripeCheckout === "boolean")
    data.enableStripeCheckout = body.enableStripeCheckout;
  if (typeof body.enableAppointments === "boolean")
    data.enableAppointments = body.enableAppointments;

  const row = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });

  return NextResponse.json({
    settings: {
      ...row,
      mountingFeesByRim: normalizeMountingFeesByRim(row.mountingFeesByRim),
      appointmentTimeSlots: normalizeAppointmentTimeSlots(row.appointmentTimeSlots),
      closedWeekdays: normalizeClosedWeekdays(row.closedWeekdays),
    },
  });
}

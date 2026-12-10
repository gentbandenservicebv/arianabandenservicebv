import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendAppointmentStatusEmail } from "@/lib/email";
import {
  normalizeAppointmentTimeSlots,
  normalizeClosedWeekdays,
} from "@/lib/settings";
import { isClosedWeekday } from "@/lib/availability";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;

  if (role === "admin") {
    const appointments = await prisma.appointment.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ appointments });
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        { customerEmail: session.user.email.toLowerCase() },
      ],
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ appointments });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const {
      tireId,
      tireBrand,
      tireModel,
      tireSize,
      tireCondition,
      quantity,
      serviceType,
      appointmentDate,
      timeSlot,
      customerName,
      customerEmail,
      customerPhone,
      licensePlate,
      carModel,
      notes,
      estimatedTotal,
      verificationCode,
    } = body;

    if (
      !tireId ||
      !tireBrand ||
      !tireModel ||
      !tireSize ||
      !appointmentDate ||
      !timeSlot ||
      !customerName ||
      !customerEmail ||
      !customerPhone
    ) {
      return NextResponse.json(
        { error: "Missing required appointment fields." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(customerEmail).trim().toLowerCase();
    const cleanDate = String(appointmentDate).trim();
    const cleanSlot = String(timeSlot).trim();

    const settingsRow = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    if (!settingsRow.enableAppointments) {
      return NextResponse.json(
        { error: "Workshop appointment booking is currently disabled." },
        { status: 403 }
      );
    }

    const configuredSlots = normalizeAppointmentTimeSlots(
      settingsRow.appointmentTimeSlots
    );
    const closedWeekdays = normalizeClosedWeekdays(settingsRow.closedWeekdays);
    const maxBookingsPerSlot = Math.max(1, settingsRow.maxBookingsPerSlot || 1);

    if (isClosedWeekday(cleanDate, closedWeekdays)) {
      return NextResponse.json(
        { error: "Our workshop is closed on the selected day. Please choose another date." },
        { status: 400 }
      );
    }

    if (!configuredSlots.includes(cleanSlot)) {
      return NextResponse.json(
        { error: "Selected time slot is not available. Please choose an open slot." },
        { status: 400 }
      );
    }

    const existingSlotCount = await prisma.appointment.count({
      where: {
        appointmentDate: cleanDate,
        timeSlot: cleanSlot,
        status: { not: "cancelled" },
      },
    });

    if (existingSlotCount >= maxBookingsPerSlot) {
      return NextResponse.json(
        {
          error: `The ${cleanSlot} slot on ${cleanDate} is already fully booked. Please select another free time slot.`,
        },
        { status: 409 }
      );
    }
    const isSignedInVerified =
      Boolean(session?.user?.emailVerified) &&
      session?.user?.email?.toLowerCase() === normalizedEmail;

    if (!isSignedInVerified) {
      const code = String(verificationCode || "").trim();
      if (!code) {
        return NextResponse.json(
          { error: "Please verify your email with the 6-digit code before booking." },
          { status: 400 }
        );
      }

      const identifier = `apt-otp:${normalizedEmail}`;
      const match = await prisma.verification.findFirst({
        where: {
          identifier,
          value: code,
          expiresAt: { gt: new Date() },
        },
      });

      if (!match) {
        return NextResponse.json(
          { error: "Invalid or expired verification code." },
          { status: 400 }
        );
      }

      await prisma.verification.deleteMany({ where: { identifier } });
    }

    const id = `APT-${Math.floor(100000 + Math.random() * 900000)}`;
    const manageToken = crypto.randomBytes(16).toString("hex");

    const appointment = await prisma.appointment.create({
      data: {
        id,
        manageToken,
        userId: session?.user?.id ?? null,
        tireId: String(tireId),
        tireBrand: String(tireBrand),
        tireModel: String(tireModel),
        tireSize: String(tireSize),
        tireCondition: String(tireCondition || "new"),
        quantity: Number(quantity) || 4,
        serviceType: String(serviceType || "mounting"),
        appointmentDate: String(appointmentDate),
        timeSlot: String(timeSlot),
        customerName: String(customerName).trim(),
        customerEmail: normalizedEmail,
        customerPhone: String(customerPhone).trim(),
        licensePlate: licensePlate ? String(licensePlate).trim().toUpperCase() : null,
        carModel: carModel ? String(carModel).trim() : null,
        notes: notes ? String(notes).trim() : null,
        estimatedTotal: Number(estimatedTotal) || 0,
        status: "pending",
      },
    });

    await sendAppointmentStatusEmail({
      to: appointment.customerEmail,
      name: appointment.customerName,
      appointmentId: appointment.id,
      tireSummary: `${appointment.quantity}x ${appointment.tireBrand} ${appointment.tireModel} (${appointment.tireSize})`,
      serviceType: appointment.serviceType,
      appointmentDate: appointment.appointmentDate,
      timeSlot: appointment.timeSlot,
      licensePlate: appointment.licensePlate,
      carModel: appointment.carModel,
      estimatedTotal: appointment.estimatedTotal,
      status: appointment.status,
      manageToken: appointment.manageToken,
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    console.error("POST /api/appointments error:", err);
    return NextResponse.json(
      { error: "Failed to create appointment." },
      { status: 500 }
    );
  }
}

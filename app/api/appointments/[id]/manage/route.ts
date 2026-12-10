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

async function authorizeCustomerAccess(id: string, token: string | null) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return { error: "Appointment not found.", status: 404 as const };
  }

  if (token && appointment.manageToken && token === appointment.manageToken) {
    return { appointment };
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    const role = (session.user as { role?: string }).role;
    const isOwner =
      appointment.userId === session.user.id ||
      appointment.customerEmail.toLowerCase() === session.user.email.toLowerCase();
    if (role === "admin" || isOwner) {
      return { appointment };
    }
  }

  return {
    error: "Unauthorized. Use the management link from your email or sign in.",
    status: 401 as const,
  };
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  const access = await authorizeCustomerAccess(id, token);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  return NextResponse.json({ appointment: access.appointment });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : null;

  const access = await authorizeCustomerAccess(id, token);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const existing = access.appointment;
  const data: {
    appointmentDate?: string;
    timeSlot?: string;
    licensePlate?: string | null;
    notes?: string | null;
    status?: string;
  } = {};

  if (typeof body.appointmentDate === "string" && body.appointmentDate) {
    data.appointmentDate = body.appointmentDate;
  }
  if (typeof body.timeSlot === "string" && body.timeSlot) {
    data.timeSlot = body.timeSlot;
  }
  if (typeof body.licensePlate === "string") {
    data.licensePlate = body.licensePlate.trim().toUpperCase() || null;
  }
  if (typeof body.notes === "string") {
    data.notes = body.notes.trim() || null;
  }
  if (body.action === "cancel") {
    data.status = "cancelled";
  } else {
    if (existing.status === "cancelled" && body.action === "rebook") {
      data.status = "pending";
    }

    const targetDate = data.appointmentDate ?? existing.appointmentDate;
    const targetSlot = data.timeSlot ?? existing.timeSlot;
    const slotChangedOrRebooking =
      targetDate !== existing.appointmentDate ||
      targetSlot !== existing.timeSlot ||
      existing.status === "cancelled";

    if (slotChangedOrRebooking) {
      const settingsRow = await prisma.siteSettings.upsert({
        where: { id: "default" },
        update: {},
        create: { id: "default" },
      });
      const configuredSlots = normalizeAppointmentTimeSlots(
        settingsRow.appointmentTimeSlots
      );
      const closedWeekdays = normalizeClosedWeekdays(settingsRow.closedWeekdays);
      const maxBookingsPerSlot = Math.max(1, settingsRow.maxBookingsPerSlot || 1);

      if (isClosedWeekday(targetDate, closedWeekdays)) {
        return NextResponse.json(
          { error: "Our workshop is closed on the selected day. Please choose another date." },
          { status: 400 }
        );
      }

      if (!configuredSlots.includes(targetSlot)) {
        return NextResponse.json(
          { error: "Selected time slot is not available in workshop hours." },
          { status: 400 }
        );
      }

      const conflictCount = await prisma.appointment.count({
        where: {
          id: { not: id },
          appointmentDate: targetDate,
          timeSlot: targetSlot,
          status: { not: "cancelled" },
        },
      });

      if (conflictCount >= maxBookingsPerSlot) {
        return NextResponse.json(
          {
            error: `The ${targetSlot} slot on ${targetDate} is already booked. Please choose another free slot.`,
          },
          { status: 409 }
        );
      }
    }
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data,
  });

  await sendAppointmentStatusEmail({
    to: updated.customerEmail,
    name: updated.customerName,
    appointmentId: updated.id,
    tireSummary: `${updated.quantity}x ${updated.tireBrand} ${updated.tireModel} (${updated.tireSize})`,
    serviceType: updated.serviceType,
    appointmentDate: updated.appointmentDate,
    timeSlot: updated.timeSlot,
    licensePlate: updated.licensePlate,
    carModel: updated.carModel,
    estimatedTotal: updated.estimatedTotal,
    status: updated.status,
    manageToken: updated.manageToken,
  });

  return NextResponse.json({ appointment: updated });
}

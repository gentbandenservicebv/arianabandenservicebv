import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendAppointmentStatusEmail } from "@/lib/email";

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
]);

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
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

  const { id } = await params;
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  const body = await req.json();

  const data: {
    status?: string;
    appointmentDate?: string;
    timeSlot?: string;
    notes?: string;
  } = {};

  if (typeof body.status === "string" && ALLOWED_STATUSES.has(body.status)) {
    data.status = body.status;
  }
  if (typeof body.appointmentDate === "string" && body.appointmentDate) {
    data.appointmentDate = body.appointmentDate;
  }
  if (typeof body.timeSlot === "string" && body.timeSlot) {
    data.timeSlot = body.timeSlot;
  }
  if (typeof body.notes === "string") {
    data.notes = body.notes;
  }

  const appointment = await prisma.appointment.update({
    where: { id },
    data,
  });

  if (data.status && data.status !== existing.status) {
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
  }

  return NextResponse.json({ appointment });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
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

  const { id } = await params;
  await prisma.appointment.delete({ where: { id } });

  return NextResponse.json({ deleted: true });
}

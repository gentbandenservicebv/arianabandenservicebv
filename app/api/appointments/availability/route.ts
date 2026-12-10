import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  normalizeAppointmentTimeSlots,
  normalizeClosedWeekdays,
} from "@/lib/settings";
import { isClosedWeekday } from "@/lib/availability";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = (searchParams.get("date") || "").trim();
  const excludeId = (searchParams.get("excludeId") || "").trim();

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

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Valid date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  const closed = isClosedWeekday(date, closedWeekdays);

  const grouped = await prisma.appointment.groupBy({
    by: ["timeSlot"],
    where: {
      appointmentDate: date,
      status: { not: "cancelled" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    _count: { id: true },
  });

  const bookedMap = new Map<string, number>();
  for (const row of grouped) {
    bookedMap.set(row.timeSlot, row._count.id);
  }

  const slots = configuredSlots.map((time) => {
    const booked = bookedMap.get(time) ?? 0;
    const remaining = closed ? 0 : Math.max(0, maxBookingsPerSlot - booked);
    return {
      time,
      booked,
      remaining,
      available: !closed && remaining > 0,
    };
  });

  return NextResponse.json({
    date,
    isClosedDay: closed,
    maxBookingsPerSlot,
    slots,
  });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendAppointmentOtpEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { email, customerName } = await req.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const identifier = `apt-otp:${normalizedEmail}`;

    await prisma.verification.deleteMany({
      where: { identifier },
    });

    await prisma.verification.create({
      data: {
        id: `otp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        identifier,
        value: code,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    await sendAppointmentOtpEmail({
      to: normalizedEmail,
      name: String(customerName || "").trim(),
      code,
    });

    return NextResponse.json({ sent: true });
  } catch (err) {
    console.error("POST /api/appointments/verify-email error:", err);
    return NextResponse.json(
      { error: "Failed to send verification code." },
      { status: 500 }
    );
  }
}

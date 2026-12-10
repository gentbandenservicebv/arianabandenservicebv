import { NextResponse } from "next/server";
import { sendContactInquiryEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const tireInfo = String(body.tireInfo || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email, and message." },
        { status: 400 }
      );
    }

    await sendContactInquiryEmail({
      name,
      email,
      phone: phone || undefined,
      tireInfo: tireInfo || undefined,
      message,
    });

    return NextResponse.json({ sent: true });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { error: "Failed to send your message." },
      { status: 500 }
    );
  }
}

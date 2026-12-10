import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api
      .getSession({ headers: reqHeaders })
      .catch(() => null);

    const body = await req.json().catch(() => ({}));
    const visitorId =
      typeof body.visitorId === "string" && body.visitorId.trim()
        ? body.visitorId.trim().slice(0, 100)
        : `anon-${Date.now()}`;

    const analytics = Boolean(body.analytics);
    const marketing = Boolean(body.marketing);
    const choice =
      body.choice === "accept_all" ||
      body.choice === "essential_only" ||
      body.choice === "custom"
        ? body.choice
        : analytics || marketing
          ? "custom"
          : "essential_only";

    const locale = body.locale === "en" ? "en" : "nl";
    const pageUrl =
      typeof body.pageUrl === "string" ? body.pageUrl.slice(0, 250) : null;

    const forwardedFor = reqHeaders.get("x-forwarded-for");
    const realIp = reqHeaders.get("x-real-ip");
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || null;
    const userAgent = reqHeaders.get("user-agent")?.slice(0, 300) || null;

    const consent = await prisma.cookieConsent.upsert({
      where: { visitorId },
      update: {
        userId: session?.user?.id ?? undefined,
        userEmail: session?.user?.email ?? undefined,
        userName: session?.user?.name ?? undefined,
        necessary: true,
        analytics,
        marketing,
        choice,
        locale,
        pageUrl,
        ipAddress,
        userAgent,
      },
      create: {
        visitorId,
        userId: session?.user?.id ?? null,
        userEmail: session?.user?.email ?? null,
        userName: session?.user?.name ?? null,
        necessary: true,
        analytics,
        marketing,
        choice,
        locale,
        pageUrl,
        ipAddress,
        userAgent,
      },
    });

    return NextResponse.json({ ok: true, id: consent.id });
  } catch {
    return NextResponse.json(
      { error: "Could not save cookie consent." },
      { status: 500 }
    );
  }
}

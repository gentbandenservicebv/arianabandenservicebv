import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if ((session.user as { role?: string }).role !== "admin") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

export async function GET() {
  const gate = await requireAdmin();
  if ("error" in gate) return gate.error;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      phone: true,
      licensePlate: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          orders: true,
          appointments: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const gate = await requireAdmin();
  if ("error" in gate) return gate.error;

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const licensePlate =
    typeof body.licensePlate === "string"
      ? body.licensePlate.trim().toUpperCase()
      : "";
  const role = body.role === "admin" ? "admin" : "customer";
  const emailVerified =
    typeof body.emailVerified === "boolean" ? body.emailVerified : true;

  if (!name || !email || password.length < 8) {
    return NextResponse.json(
      {
        error:
          "Name, valid email, and password (at least 8 characters) are required.",
      },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: `A user with email "${email}" already exists.` },
      { status: 409 }
    );
  }

  try {
    const res = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        phone,
        licensePlate,
      },
    });

    if (!res?.user?.id) {
      return NextResponse.json(
        { error: "Failed to create user via Better Auth." },
        { status: 500 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: res.user.id },
      data: {
        role,
        emailVerified,
        phone,
        licensePlate,
      },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        phone: true,
        licensePlate: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            orders: true,
            appointments: true,
          },
        },
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not create user account.",
      },
      { status: 500 }
    );
  }
}

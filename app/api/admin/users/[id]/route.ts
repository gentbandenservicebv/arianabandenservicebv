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

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdmin();
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};

  if (typeof body.name === "string" && body.name.trim()) {
    data.name = body.name.trim();
  }
  if (typeof body.phone === "string") {
    data.phone = body.phone.trim();
  }
  if (typeof body.licensePlate === "string") {
    data.licensePlate = body.licensePlate.trim().toUpperCase();
  }
  if (typeof body.emailVerified === "boolean") {
    data.emailVerified = body.emailVerified;
  }
  if (body.role === "admin" || body.role === "customer") {
    if (id === gate.session.user.id && body.role !== "admin") {
      return NextResponse.json(
        { error: "You cannot remove admin privileges from your own account." },
        { status: 400 }
      );
    }
    data.role = body.role;
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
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
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdmin();
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  if (id === gate.session.user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own currently signed-in admin account." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

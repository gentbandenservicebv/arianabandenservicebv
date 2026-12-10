import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugifyBrand, type BrandTier } from "@/lib/brands";

const VALID_TIERS = new Set<BrandTier>(["premium", "midrange", "budget"]);

function normalizeTier(value: unknown): BrandTier {
  if (typeof value === "string" && VALID_TIERS.has(value as BrandTier)) {
    return value as BrandTier;
  }
  return "premium";
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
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

  const { id } = await context.params;
  const existing = await prisma.brand.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Brand not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const nextName =
    typeof body.name === "string" && body.name.trim()
      ? body.name.trim()
      : existing.name;
  const nextSlug =
    typeof body.slug === "string" && body.slug.trim()
      ? slugifyBrand(body.slug)
      : nextName !== existing.name
      ? slugifyBrand(nextName)
      : existing.slug;

  const conflict = await prisma.brand.findFirst({
    where: {
      id: { not: id },
      OR: [
        { name: { equals: nextName, mode: "insensitive" } },
        { slug: nextSlug },
      ],
    },
  });

  if (conflict) {
    return NextResponse.json(
      { error: `Another brand named "${conflict.name}" already exists.` },
      { status: 409 }
    );
  }

  const updated = await prisma.brand.update({
    where: { id },
    data: {
      name: nextName,
      slug: nextSlug,
      logoUrl:
        body.logoUrl === null
          ? null
          : typeof body.logoUrl === "string"
          ? body.logoUrl.trim() || null
          : existing.logoUrl,
      tier: body.tier !== undefined ? normalizeTier(body.tier) : existing.tier,
      country:
        body.country === null
          ? null
          : typeof body.country === "string"
          ? body.country.trim() || null
          : existing.country,
      description:
        body.description === null
          ? null
          : typeof body.description === "string"
          ? body.description.trim() || null
          : existing.description,
      featured:
        typeof body.featured === "boolean" ? body.featured : existing.featured,
      sortOrder:
        typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
          ? Math.round(body.sortOrder)
          : existing.sortOrder,
    },
  });

  if (nextName !== existing.name) {
    await prisma.tire.updateMany({
      where: { brand: existing.name },
      data: { brand: nextName },
    });
  }

  const tireCount = await prisma.tire.count({
    where: { brand: updated.name },
  });

  return NextResponse.json({
    brand: {
      ...updated,
      tier: normalizeTier(updated.tier),
      tireCount,
    },
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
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

  const { id } = await context.params;
  const existing = await prisma.brand.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Brand not found." }, { status: 404 });
  }

  await prisma.brand.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

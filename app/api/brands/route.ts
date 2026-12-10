import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_BRANDS, slugifyBrand, type BrandTier } from "@/lib/brands";

const VALID_TIERS = new Set<BrandTier>(["premium", "midrange", "budget"]);

function normalizeTier(value: unknown): BrandTier {
  if (typeof value === "string" && VALID_TIERS.has(value as BrandTier)) {
    return value as BrandTier;
  }
  return "premium";
}

export async function GET() {
  const existingCount = await prisma.brand.count();
  if (existingCount === 0) {
    await prisma.brand.createMany({
      data: DEFAULT_BRANDS.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        logoUrl: b.logoUrl,
        tier: b.tier,
        country: b.country,
        description: b.description,
        featured: b.featured,
        sortOrder: b.sortOrder,
      })),
      skipDuplicates: true,
    });
  }

  const [rows, tireCounts] = await Promise.all([
    prisma.brand.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.tire.groupBy({
      by: ["brand"],
      _count: { id: true },
    }),
  ]);

  const countMap = new Map<string, number>();
  for (const row of tireCounts) {
    countMap.set(row.brand.toLowerCase(), row._count.id);
  }

  const brands = rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    logoUrl: row.logoUrl,
    tier: normalizeTier(row.tier),
    country: row.country,
    description: row.description,
    featured: row.featured,
    sortOrder: row.sortOrder,
    tireCount: countMap.get(row.name.toLowerCase()) ?? 0,
  }));

  return NextResponse.json({ brands });
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if ((session.user as { role?: string }).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Brand name is required." }, { status: 400 });
  }

  const slug =
    typeof body.slug === "string" && body.slug.trim()
      ? slugifyBrand(body.slug)
      : slugifyBrand(name);

  if (!slug) {
    return NextResponse.json({ error: "Invalid brand slug." }, { status: 400 });
  }

  const duplicate = await prisma.brand.findFirst({
    where: {
      OR: [
        { name: { equals: name, mode: "insensitive" } },
        { slug },
      ],
    },
  });

  if (duplicate) {
    return NextResponse.json(
      { error: `Brand "${duplicate.name}" already exists.` },
      { status: 409 }
    );
  }

  const created = await prisma.brand.create({
    data: {
      id: `brand-${slug}-${Date.now()}`,
      name,
      slug,
      logoUrl:
        typeof body.logoUrl === "string" && body.logoUrl.trim()
          ? body.logoUrl.trim()
          : null,
      tier: normalizeTier(body.tier),
      country:
        typeof body.country === "string" && body.country.trim()
          ? body.country.trim()
          : null,
      description:
        typeof body.description === "string" && body.description.trim()
          ? body.description.trim()
          : null,
      featured: typeof body.featured === "boolean" ? body.featured : true,
      sortOrder:
        typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
          ? Math.round(body.sortOrder)
          : 50,
    },
  });

  return NextResponse.json({
    brand: {
      ...created,
      tier: normalizeTier(created.tier),
      tireCount: 0,
    },
  });
}

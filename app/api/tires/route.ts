import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TIRES_CATALOG, type EuGrade, type NoiseClass, type Tire } from "@/lib/tires";

function mapDbTireToClient(row: {
  id: string;
  brand: string;
  model: string;
  width: number;
  aspectRatio: number;
  rimDiameter: number;
  loadIndex: string;
  speedIndex: string;
  season: string;
  condition: string;
  vehicleType: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  inStockWorkshop: boolean;
  montageAvailable: boolean;
  fuelGrade: string;
  wetGripGrade: string;
  noiseDb: number;
  noiseClass: string;
  treadDepthMm: number;
  dotYear: number;
  dotCode: string | null;
  xl: boolean;
  runFlat: boolean;
  threePmsf: boolean;
  rimProtector: boolean;
  evReady: boolean;
  homologation: string | null;
  repairHistory: string;
  ean: string | null;
  tier: string;
  description: string | null;
  highlights: string[];
  imageUrl: string | null;
  images: string[];
}): Tire {
  const images = row.images?.length
    ? row.images
    : row.imageUrl
      ? [row.imageUrl]
      : [];
  return {
    id: row.id,
    brand: row.brand,
    model: row.model,
    width: row.width,
    aspectRatio: row.aspectRatio,
    rimDiameter: row.rimDiameter,
    loadIndex: row.loadIndex,
    speedIndex: row.speedIndex,
    season: row.season as Tire["season"],
    condition: row.condition as Tire["condition"],
    vehicleType: row.vehicleType as Tire["vehicleType"],
    price: row.price,
    originalPrice: row.originalPrice ?? undefined,
    stock: row.stock,
    inStockWorkshop: row.inStockWorkshop,
    montageAvailable: row.montageAvailable,
    euLabel: {
      fuel: row.fuelGrade as EuGrade,
      wetGrip: row.wetGripGrade as EuGrade,
      noiseDb: row.noiseDb,
      noiseClass: (row.noiseClass || "B") as NoiseClass,
    },
    treadDepthMm: row.treadDepthMm,
    dotYear: row.dotYear,
    dotCode: row.dotCode ?? undefined,
    xl: row.xl,
    runFlat: row.runFlat,
    threePmsf: row.threePmsf,
    rimProtector: row.rimProtector,
    evReady: row.evReady,
    homologation: row.homologation ?? undefined,
    repairHistory: (row.repairHistory || "none") as Tire["repairHistory"],
    ean: row.ean ?? undefined,
    tier: row.tier as Tire["tier"],
    description: row.description ?? undefined,
    highlights: row.highlights,
    imageUrl: images[0],
    images,
  };
}

export async function GET() {
  const count = await prisma.tire.count();
  if (count === 0) {
    await prisma.tire.createMany({
      data: TIRES_CATALOG.map((t) => ({
        id: t.id,
        brand: t.brand,
        model: t.model,
        width: t.width,
        aspectRatio: t.aspectRatio,
        rimDiameter: t.rimDiameter,
        loadIndex: t.loadIndex,
        speedIndex: t.speedIndex,
        season: t.season,
        condition: t.condition,
        vehicleType: t.vehicleType,
        price: t.price,
        originalPrice: t.originalPrice ?? null,
        stock: t.stock,
        inStockWorkshop: t.inStockWorkshop ?? true,
        montageAvailable: t.montageAvailable ?? true,
        fuelGrade: t.euLabel.fuel,
        wetGripGrade: t.euLabel.wetGrip,
        noiseDb: t.euLabel.noiseDb,
        noiseClass: t.euLabel.noiseClass ?? "B",
        treadDepthMm: t.treadDepthMm,
        dotYear: t.dotYear,
        dotCode: t.dotCode ?? null,
        xl: Boolean(t.xl),
        runFlat: Boolean(t.runFlat),
        threePmsf: Boolean(t.threePmsf),
        rimProtector: Boolean(t.rimProtector),
        evReady: Boolean(t.evReady),
        homologation: t.homologation ?? null,
        repairHistory: t.repairHistory ?? "none",
        ean: t.ean ?? null,
        tier: t.tier,
        description: t.description ?? null,
        highlights: t.highlights,
        imageUrl: t.imageUrl ?? null,
        images: t.images ?? (t.imageUrl ? [t.imageUrl] : []),
      })),
      skipDuplicates: true,
    });
  }

  const rows = await prisma.tire.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tires: rows.map(mapDbTireToClient) });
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

  const body = await req.json();
  const images: string[] = Array.isArray(body.images)
    ? body.images.filter((u: unknown): u is string => typeof u === "string" && u.trim().length > 0)
    : body.imageUrl
      ? [String(body.imageUrl)]
      : [];

  const created = await prisma.tire.create({
    data: {
      id: body.id || `${String(body.brand || "tire").toLowerCase().slice(0, 3)}-${Date.now()}`,
      brand: String(body.brand),
      model: String(body.model),
      width: Number(body.width),
      aspectRatio: Number(body.aspectRatio),
      rimDiameter: Number(body.rimDiameter),
      loadIndex: String(body.loadIndex || "91"),
      speedIndex: String(body.speedIndex || "V"),
      season: String(body.season || "summer"),
      condition: String(body.condition || "used"),
      vehicleType: String(body.vehicleType || "car"),
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
      stock: Number(body.stock) || 1,
      inStockWorkshop:
        typeof body.inStockWorkshop === "boolean" ? body.inStockWorkshop : true,
      montageAvailable:
        typeof body.montageAvailable === "boolean" ? body.montageAvailable : true,
      fuelGrade: String(body.euLabel?.fuel || "B"),
      wetGripGrade: String(body.euLabel?.wetGrip || "A"),
      noiseDb: Number(body.euLabel?.noiseDb || 70),
      noiseClass: String(body.euLabel?.noiseClass || "B"),
      treadDepthMm: Number(body.treadDepthMm) || 6.5,
      dotYear: Number(body.dotYear) || 2024,
      dotCode: body.dotCode ? String(body.dotCode) : null,
      xl: Boolean(body.xl),
      runFlat: Boolean(body.runFlat),
      threePmsf: Boolean(body.threePmsf),
      rimProtector: Boolean(body.rimProtector),
      evReady: Boolean(body.evReady),
      homologation: body.homologation ? String(body.homologation) : null,
      repairHistory: String(body.repairHistory || "none"),
      ean: body.ean ? String(body.ean) : null,
      tier: String(body.tier || "premium"),
      description: body.description ? String(body.description) : null,
      highlights: Array.isArray(body.highlights) ? body.highlights : [],
      imageUrl: images[0] ?? null,
      images,
    },
  });

  return NextResponse.json({ tire: mapDbTireToClient(created) }, { status: 201 });
}

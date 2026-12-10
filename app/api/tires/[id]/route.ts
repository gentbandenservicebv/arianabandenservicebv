import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { EuGrade, NoiseClass, Tire } from "@/lib/tires";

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
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (typeof body.brand === "string") data.brand = body.brand;
  if (typeof body.model === "string") data.model = body.model;
  if (typeof body.width === "number") data.width = body.width;
  if (typeof body.aspectRatio === "number") data.aspectRatio = body.aspectRatio;
  if (typeof body.rimDiameter === "number") data.rimDiameter = body.rimDiameter;
  if (typeof body.loadIndex === "string") data.loadIndex = body.loadIndex;
  if (typeof body.speedIndex === "string") data.speedIndex = body.speedIndex;
  if (typeof body.season === "string") data.season = body.season;
  if (typeof body.condition === "string") data.condition = body.condition;
  if (typeof body.vehicleType === "string") data.vehicleType = body.vehicleType;
  if (typeof body.price === "number") data.price = body.price;
  if (typeof body.stock === "number") data.stock = body.stock;
  if (typeof body.inStockWorkshop === "boolean")
    data.inStockWorkshop = body.inStockWorkshop;
  if (typeof body.montageAvailable === "boolean")
    data.montageAvailable = body.montageAvailable;
  if (typeof body.treadDepthMm === "number") data.treadDepthMm = body.treadDepthMm;
  if (typeof body.dotYear === "number") data.dotYear = body.dotYear;
  if (typeof body.dotCode === "string") data.dotCode = body.dotCode || null;
  if (typeof body.xl === "boolean") data.xl = body.xl;
  if (typeof body.runFlat === "boolean") data.runFlat = body.runFlat;
  if (typeof body.threePmsf === "boolean") data.threePmsf = body.threePmsf;
  if (typeof body.rimProtector === "boolean") data.rimProtector = body.rimProtector;
  if (typeof body.evReady === "boolean") data.evReady = body.evReady;
  if (typeof body.homologation === "string") data.homologation = body.homologation || null;
  if (typeof body.repairHistory === "string") data.repairHistory = body.repairHistory;
  if (typeof body.ean === "string") data.ean = body.ean || null;
  if (typeof body.description === "string") data.description = body.description || null;
  if (body.euLabel) {
    if (body.euLabel.fuel) data.fuelGrade = body.euLabel.fuel;
    if (body.euLabel.wetGrip) data.wetGripGrade = body.euLabel.wetGrip;
    if (typeof body.euLabel.noiseDb === "number") data.noiseDb = body.euLabel.noiseDb;
    if (body.euLabel.noiseClass) data.noiseClass = body.euLabel.noiseClass;
  }
  if (Array.isArray(body.images)) {
    const clean = body.images.filter(
      (u: unknown): u is string => typeof u === "string" && u.trim().length > 0
    );
    data.images = clean;
    data.imageUrl = clean[0] ?? null;
  }

  const updated = await prisma.tire.update({
    where: { id },
    data,
  });

  const images = updated.images?.length
    ? updated.images
    : updated.imageUrl
      ? [updated.imageUrl]
      : [];

  const tire: Tire = {
    id: updated.id,
    brand: updated.brand,
    model: updated.model,
    width: updated.width,
    aspectRatio: updated.aspectRatio,
    rimDiameter: updated.rimDiameter,
    loadIndex: updated.loadIndex,
    speedIndex: updated.speedIndex,
    season: updated.season as Tire["season"],
    condition: updated.condition as Tire["condition"],
    vehicleType: updated.vehicleType as Tire["vehicleType"],
    price: updated.price,
    originalPrice: updated.originalPrice ?? undefined,
    stock: updated.stock,
    inStockWorkshop: updated.inStockWorkshop,
    montageAvailable: updated.montageAvailable,
    euLabel: {
      fuel: updated.fuelGrade as EuGrade,
      wetGrip: updated.wetGripGrade as EuGrade,
      noiseDb: updated.noiseDb,
      noiseClass: (updated.noiseClass || "B") as NoiseClass,
    },
    treadDepthMm: updated.treadDepthMm,
    dotYear: updated.dotYear,
    dotCode: updated.dotCode ?? undefined,
    xl: updated.xl,
    runFlat: updated.runFlat,
    threePmsf: updated.threePmsf,
    rimProtector: updated.rimProtector,
    evReady: updated.evReady,
    homologation: updated.homologation ?? undefined,
    repairHistory: (updated.repairHistory || "none") as Tire["repairHistory"],
    ean: updated.ean ?? undefined,
    tier: updated.tier as Tire["tier"],
    description: updated.description ?? undefined,
    highlights: updated.highlights,
    imageUrl: images[0],
    images,
  };

  return NextResponse.json({ tire });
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
  await prisma.tire.delete({ where: { id } });

  return NextResponse.json({ deleted: true });
}

import { prisma } from "./prisma";
import { TIRES_CATALOG, type EuGrade, type NoiseClass, type Tire } from "./tires";

export async function getTireById(id: string): Promise<Tire | null> {
  try {
    const row = await prisma.tire.findUnique({ where: { id } });
    if (row) {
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
  } catch {
    // Fallback to static catalog
  }

  return TIRES_CATALOG.find((item) => item.id === id) ?? null;
}
